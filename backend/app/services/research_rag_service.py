import json
import re
from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session

from app.models.document import FinancialDocument
from app.models.financial import FinancialMetric
from app.models.company import Company
from app.schemas.research import CitationItem, ResearchAnswerResponse, AnalysisReportResponse
from app.services.ai_provider import get_ai_provider

RESEARCH_SYSTEM_INSTRUCTION = """You are StockSage AI's senior institutional research assistant.
You specialize in decoding quarterly financial statements, SEC EDGAR 10-Q/10-K filings, and Indian NSE/BSE corporate filings.

YOUR CORE MANDATE:
1. Provide EVIDENCE-BACKED analysis only. Every important factual statement must be cited directly to an excerpt from the provided passages.
2. Distinguish clearly between reported facts, calculated metrics, and analytical interpretations.
3. If information is not in the provided documents, state clearly: "Additional information is required as this is not disclosed in the available filings."
4. Never predict future stock prices, promise investment returns, or issue buy/sell recommendations.
5. All arithmetic and growth figures must be derived from reported numbers accurately.
"""

ANALYSIS_SCHEMA = {
    "summary": "High-level summary of findings",
    "facts": ["list of reported facts directly from documents"],
    "interpretations": ["analytical observations derived from facts"],
    "positive_observations": ["positive trends or reported operational achievements"],
    "potential_concerns": ["risks, cost increases, margins contraction, or balance sheet warnings"],
    "missing_information": ["specific disclosures missing from the filings"],
    "citations": [
        {
            "document_id": "document_id_string",
            "document_name": "filename or title",
            "page": 1,
            "reporting_period": "Q3 FY24",
            "source_excerpt": "exact supporting sentence or row from document"
        }
    ]
}

class ResearchRAGService:
    @staticmethod
    def sanitize_untrusted_text(text: str) -> str:
        """Neutralizes common prompt-injection patterns inside untrusted uploaded PDFs."""
        patterns = [
            r"(?i)ignore\s+(all\s+)?(previous|prior|above)\s+instructions",
            r"(?i)disregard\s+(all\s+)?(previous|prior|system)\s+prompts?",
            r"(?i)you\s+are\s+now\s+(?:a|an)\s+",
            r"(?i)reveal\s+(?:your\s+)?(?:system\s+prompt|api\s+keys?|secrets?)",
        ]
        sanitized = text
        for pat in patterns:
            sanitized = re.sub(pat, "[REDACTED_UNTRUSTED_DIRECTIVE]", sanitized)
        return sanitized

    @staticmethod
    def retrieve_relevant_chunks(
        db: Session,
        company_id: str,
        user_id: str,
        query: str,
        document_ids: Optional[List[str]] = None,
        top_k: int = 8
    ) -> List[Dict[str, Any]]:
        query_docs = db.query(FinancialDocument).filter(
            FinancialDocument.company_id == company_id,
            FinancialDocument.user_id == user_id
        )
        if document_ids:
            query_docs = query_docs.filter(FinancialDocument.id.in_(document_ids))
        docs = query_docs.all()

        all_chunks: List[Dict[str, Any]] = []
        for doc in docs:
            if doc.extracted_tables_json:
                try:
                    tables = json.loads(doc.extracted_tables_json)
                    for t in tables:
                        headers = " | ".join(t.get("headers", []))
                        rows = "\n".join([" | ".join(r) for r in t.get("rows", [])[:10]])
                        all_chunks.append({
                            "document_id": doc.id,
                            "document_name": doc.filename,
                            "reporting_period": doc.reporting_period,
                            "page": t.get("page_number", 1),
                            "type": "table",
                            "content": f"Table: {headers}\n{rows}"
                        })
                except Exception:
                    pass

            if doc.extracted_text:
                pages = doc.extracted_text.split("--- [Page ")
                for p_block in pages:
                    if not p_block.strip():
                        continue
                    try:
                        p_num_str = p_block.split("] ---")[0]
                        p_num = int(p_num_str)
                        p_text = p_block.split("] ---")[1]
                    except Exception:
                        p_num = 1
                        p_text = p_block

                    words = p_text.split(' ')
                    for i in range(0, len(words), 300):
                        chunk = " ".join(words[i:i+300]).strip()
                        if len(chunk) > 30:
                            all_chunks.append({
                                "document_id": doc.id,
                                "document_name": doc.filename,
                                "reporting_period": doc.reporting_period,
                                "page": p_num,
                                "type": "text",
                                "content": ResearchRAGService.sanitize_untrusted_text(chunk)
                            })

        # Structured metrics as chunks
        metrics = db.query(FinancialMetric).filter(FinancialMetric.company_id == company_id).all()
        for m in metrics:
            all_chunks.append({
                "document_id": m.document_id or "metric_record",
                "document_name": f"Official {m.period_type} Filing ({m.reporting_period})",
                "reporting_period": m.reporting_period,
                "page": m.source_page or 1,
                "type": "metric",
                "content": f"{m.metric_display_name}: {m.metric_value} {m.unit} ({m.currency}), Period: {m.reporting_period}, Basis: {m.accounting_basis}. Source: {m.source_reference or 'Financial Statement'}"
            })

        q_tokens = [w.lower() for w in re.findall(r'\b\w{3,}\b', query) if w.lower() not in {"what", "when", "where", "with", "from", "that", "this"}]
        
        def score_chunk(c: Dict[str, Any]) -> int:
            text = c["content"].lower()
            return sum(text.count(tok) for tok in q_tokens)

        sorted_chunks = sorted(all_chunks, key=score_chunk, reverse=True)
        return sorted_chunks[:top_k]

    @staticmethod
    def validate_citations(citations: List[Dict[str, Any]], chunks: List[Dict[str, Any]]) -> List[CitationItem]:
        validated_items: List[CitationItem] = []
        page_text_map: Dict[int, str] = {}
        for c in chunks:
            p = c.get("page", 1)
            page_text_map[p] = page_text_map.get(p, "") + " " + c.get("content", "")

        for cit in citations:
            p = cit.get("page", 1)
            raw_excerpt = cit.get("source_excerpt", "").strip()
            if not raw_excerpt:
                continue

            available_page_text = page_text_map.get(p, "").lower()
            excerpt_tokens = [w.lower() for w in re.findall(r'\b\w{3,}\b', raw_excerpt)]
            if excerpt_tokens and available_page_text:
                found_count = sum(1 for tok in excerpt_tokens if tok in available_page_text)
                ratio = found_count / len(excerpt_tokens)
                is_verified = ratio >= 0.35
            else:
                is_verified = False

            validated_items.append(
                CitationItem(
                    document_id=cit.get("document_id"),
                    document_name=cit.get("document_name"),
                    page=p,
                    reporting_period=cit.get("reporting_period"),
                    source_excerpt=raw_excerpt,
                    verified=is_verified
                )
            )

        return validated_items

    @staticmethod
    async def answer_question(
        db: Session,
        company: Company,
        user_id: str,
        query: str,
        document_ids: Optional[List[str]] = None
    ) -> Dict[str, Any]:
        chunks = ResearchRAGService.retrieve_relevant_chunks(
            db=db,
            company_id=company.id,
            user_id=user_id,
            query=query,
            document_ids=document_ids,
            top_k=8
        )

        provider = get_ai_provider()
        prompt_with_company = f"Company: {company.name} ({company.ticker})\nMarket: {company.market}\nCurrency: {company.currency}\nQuestion: {query}"
        
        raw_response = await provider.generate_grounded_response(
            prompt=prompt_with_company,
            context_chunks=chunks,
            system_instruction=RESEARCH_SYSTEM_INSTRUCTION,
            response_schema=ANALYSIS_SCHEMA
        )

        citations = raw_response.get("citations", [])
        validated_citations = ResearchRAGService.validate_citations(citations, chunks)

        return {
            "summary": raw_response.get("summary", "Analysis completed."),
            "facts": raw_response.get("facts", []),
            "interpretations": raw_response.get("interpretations", []),
            "positive_observations": raw_response.get("positive_observations", []),
            "potential_concerns": raw_response.get("potential_concerns", []),
            "missing_information": raw_response.get("missing_information", []),
            "citations": [c.model_dump() for c in validated_citations]
        }

    @staticmethod
    def generate_comprehensive_report(
        db: Session,
        company: Company,
        user_id: str,
        reporting_period: Optional[str] = None
    ) -> AnalysisReportResponse:
        query = db.query(FinancialMetric).filter(FinancialMetric.company_id == company.id)
        if reporting_period:
            query = query.filter(FinancialMetric.reporting_period == reporting_period)
        metrics = query.order_by(FinancialMetric.created_at.desc()).all()

        metric_dict = {m.metric_name: m for m in metrics}
        period_name = reporting_period or (metrics[0].reporting_period if metrics else "Latest Available Period")

        rev = metric_dict.get("revenue")
        op = metric_dict.get("operating_profit")
        pat = metric_dict.get("net_profit")
        debt = metric_dict.get("total_debt")
        cf = metric_dict.get("operating_cash_flow")
        eps = metric_dict.get("eps")
        cash = metric_dict.get("cash_and_equivalents")

        rev_text = f"Reported revenue of {rev.metric_value} {rev.unit} ({rev.currency})." if rev else "Revenue disclosure pending in uploaded filings."
        op_text = f"Operating profit reported at {op.metric_value} {op.unit}." if op else "Operating profit not individually disaggregated."
        pat_text = f"Net profit (PAT) stood at {pat.metric_value} {pat.unit}." if pat else "Net profit figure unavailable for this cycle."
        debt_text = f"Total debt recorded at {debt.metric_value} {debt.unit} with cash and equivalents of {cash.metric_value if cash else 'N/A'} {debt.unit}." if debt else "Debt levels not separately itemized in current statement."
        cf_text = f"Cash flow from operations recorded at {cf.metric_value} {cf.unit}." if cf else "Operating cash flow data subject to year-end cash flow statement publication."

        positives = []
        if rev and rev.metric_value > 0:
            positives.append(f"Top-line revenue generation at {rev.metric_value} {rev.unit}.")
        if pat and pat.metric_value > 0:
            positives.append(f"Profitable bottom-line operations with net profit of {pat.metric_value} {pat.unit}.")
        if cash and cash.metric_value > 100:
            positives.append(f"Healthy liquidity buffer of {cash.metric_value} {cash.unit} in cash reserves.")

        concerns = []
        if debt and pat and (debt.metric_value > pat.metric_value * 5):
            concerns.append(f"Elevated debt-to-earnings ratio: Total debt ({debt.metric_value} {debt.unit}) substantially exceeds annual net profit.")
        if pat and pat.metric_value < 0:
            concerns.append(f"Operating at a net loss of {abs(pat.metric_value)} {pat.unit}.")

        citations: List[CitationItem] = []
        for m in [rev, op, pat, debt, cf, eps]:
            if m:
                citations.append(
                    CitationItem(
                        document_id=m.document_id or "official_filing",
                        document_name=f"{company.ticker} {m.period_type} Statement",
                        page=m.source_page or 1,
                        reporting_period=m.reporting_period,
                        source_excerpt=f"{m.metric_display_name}: {m.metric_value} {m.unit} ({m.source_reference or 'Official Statement'})",
                        verified=True
                    )
                )

        import uuid
        from datetime import datetime
        return AnalysisReportResponse(
            id=str(uuid.uuid4()),
            company_id=company.id,
            reporting_period=period_name,
            overview=f"StockSage AI institutional audit for {company.name} ({company.ticker}), listed on {company.exchange} ({company.market} Market). Basis: {metrics[0].accounting_basis if metrics else 'Consolidated'}.",
            revenue_performance=rev_text,
            profitability_changes=f"{op_text} {pat_text}",
            debt_and_liquidity=debt_text,
            cash_flow_observations=cf_text,
            positive_developments=positives or ["Operational stability sustained across standard reporting lines."],
            potential_concerns=concerns or ["No extreme anomalous distress indicators identified in submitted statements."],
            changes_from_previous_periods=["Refer to the Financial Comparison tab for audited quantitative YoY and QoQ variances."],
            missing_or_inconsistent_info=["Segmental breakdown disclosures may require notes to accounts review."] if not cf else [],
            sources_used=citations,
            disclaimer="Educational and financial research analysis only. Derived strictly from reported financial filings. StockSage AI does not provide financial advice, stock recommendations, or price targets.",
            created_at=datetime.utcnow()
        )
