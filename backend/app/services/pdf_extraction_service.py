import re
import json
from pathlib import Path
from typing import Dict, Any, List, Optional, Tuple
import fitz  # PyMuPDF
import pdfplumber

class PDFExtractionService:
    @staticmethod
    def extract_document(file_path: Path) -> Dict[str, Any]:
        """
        Extracts structured text, tables, detected reporting period, and financial metrics from a PDF file.
        Uses PyMuPDF for fast, high-fidelity text and page-coordinate extraction,
        and pdfplumber for structured tabular parsing.
        """
        if not file_path.exists():
            raise FileNotFoundError(f"PDF file not found at {file_path}")

        pages_data: List[Dict[str, Any]] = []
        full_text_list: List[str] = []
        total_pages = 0

        # Step 1: PyMuPDF text & page structure extraction
        try:
            doc = fitz.open(str(file_path))
            total_pages = len(doc)
            
            for page_idx in range(total_pages):
                page = doc[page_idx]
                page_num = page_idx + 1
                text = page.get_text("text")
                cleaned_text = re.sub(r'\s+', ' ', text).strip()
                
                pages_data.append({
                    "page_number": page_num,
                    "raw_text": text,
                    "cleaned_text": cleaned_text,
                    "char_count": len(text)
                })
                if cleaned_text:
                    full_text_list.append(f"--- [Page {page_num}] ---\n{cleaned_text}")
            doc.close()
        except Exception as e:
            raise RuntimeError(f"PyMuPDF text extraction failed: {str(e)}")

        combined_text = "\n\n".join(full_text_list)
        if not combined_text.strip():
            raise ValueError("The uploaded PDF does not contain extractable text. Scanned or image-only documents without embedded text are not supported in this run.")

        # Step 2: pdfplumber table extraction
        extracted_tables: List[Dict[str, Any]] = []
        try:
            with pdfplumber.open(str(file_path)) as pdf:
                for idx, page in enumerate(pdf.pages):
                    page_num = idx + 1
                    tables = page.extract_tables()
                    for t_idx, table in enumerate(tables):
                        # Filter out empty or trivial tables
                        if table and len(table) > 1:
                            cleaned_rows = [
                                [str(cell).strip() if cell is not None else "" for cell in row]
                                for row in table
                            ]
                            # Identify header row
                            headers = cleaned_rows[0]
                            rows = cleaned_rows[1:]
                            extracted_tables.append({
                                "page_number": page_num,
                                "table_index": t_idx + 1,
                                "headers": headers,
                                "rows": rows,
                                "row_count": len(rows),
                            })
        except Exception as e:
            # Fallback if pdfplumber fails on some pages, keep extracted text
            pass

        # Step 3: Detect reporting period and document type
        reporting_period, doc_type = PDFExtractionService.detect_period_and_type(combined_text)

        # Step 4: Extract candidate financial metrics
        metrics = PDFExtractionService.extract_financial_metrics(pages_data, extracted_tables)

        # Step 5: Build document chunks for RAG grounding
        chunks = PDFExtractionService.create_document_chunks(pages_data, extracted_tables)

        return {
            "page_count": total_pages,
            "reporting_period": reporting_period,
            "document_type": doc_type,
            "pages": pages_data,
            "tables": extracted_tables,
            "extracted_text": combined_text,
            "metrics": metrics,
            "chunks": chunks
        }

    @staticmethod
    def detect_period_and_type(text: str) -> Tuple[Optional[str], str]:
        """
        Detects reporting period (e.g. Q3 FY24, FY 2023-24, Q2 2024) and document type.
        """
        lower = text.lower()
        
        # Document Type
        doc_type = "Financial Report"
        if "annual report" in lower:
            doc_type = "Annual Report"
        elif "investor presentation" in lower or "earnings presentation" in lower:
            doc_type = "Investor Presentation"
        elif "quarterly" in lower or "financial results" in lower or "earnings release" in lower:
            doc_type = "Quarterly Results"

        # Period detection
        # Matches: Q1/Q2/Q3/Q4 FY24 / FY2024 / FY 2023-24
        period = None
        q_match = re.search(r'(q[1-4])\s*(?:of\s*)?(?:fy\s*([0-9]{2,4})|20[0-9]{2})', lower)
        if q_match:
            period = q_match.group(0).upper()
        else:
            fy_match = re.search(r'(?:financial year|fy)\s*(?:20[0-9]{2}(?:-[0-9]{2,4})?|[0-9]{2,4})', lower)
            if fy_match:
                period = fy_match.group(0).upper()
            else:
                quarter_word = re.search(r'(first|second|third|fourth)\s+quarter\s*(?:of\s*)?(?:fy)?\s*(20[0-9]{2})', lower)
                if quarter_word:
                    q_num = {"first": "Q1", "second": "Q2", "third": "Q3", "fourth": "Q4"}.get(quarter_word.group(1), "Q")
                    period = f"{q_num} {quarter_word.group(2)}"

        if not period:
            period = "Latest Reported Period"

        return period, doc_type

    @staticmethod
    def extract_financial_metrics(
        pages: List[Dict[str, Any]],
        tables: List[Dict[str, Any]]
    ) -> List[Dict[str, Any]]:
        """
        Rule-grounded financial metric extractor with source page and row references.
        """
        patterns = {
            "revenue": [
                r"(?:revenue from operations|total income|total revenue|net revenue|sales)\s*[:=]?\s*(?:rs\.?|inr|usd|[₹$€])?\s*([\d,]+(?:\.\d+)?)",
            ],
            "operating_profit": [
                r"(?:operating profit|ebitda|operating ebitda|profit from operations)\s*[:=]?\s*(?:rs\.?|inr|usd|[₹$€])?\s*([\d,]+(?:\.\d+)?)",
            ],
            "net_profit": [
                r"(?:profit after tax|net profit|pat|net income|profit for the period)\s*[:=]?\s*(?:rs\.?|inr|usd|[₹$€])?\s*([\d,]+(?:\.\d+)?)",
            ],
            "eps": [
                r"(?:basic eps|earnings per share|eps)\s*[:=]?\s*(?:rs\.?|inr|usd|[₹$€])?\s*([\d,]+(?:\.\d+)?)",
            ],
            "total_debt": [
                r"(?:total debt|gross debt|total borrowings)\s*[:=]?\s*(?:rs\.?|inr|usd|[₹$€])?\s*([\d,]+(?:\.\d+)?)",
            ],
            "cash_and_equivalents": [
                r"(?:cash and cash equivalents|cash & bank balances)\s*[:=]?\s*(?:rs\.?|inr|usd|[₹$€])?\s*([\d,]+(?:\.\d+)?)",
            ],
        }

        display_names = {
            "revenue": "Revenue from Operations",
            "operating_profit": "Operating Profit (EBITDA)",
            "net_profit": "Net Profit (PAT)",
            "eps": "Earnings Per Share (EPS)",
            "total_debt": "Total Debt",
            "cash_and_equivalents": "Cash and Cash Equivalents",
        }

        found_metrics: List[Dict[str, Any]] = []
        seen = set()

        # Check in structured tables first (highest fidelity)
        for tbl in tables:
            page_num = tbl["page_number"]
            headers = [h.lower() for h in tbl["headers"]]
            
            for row_idx, row in enumerate(tbl["rows"]):
                if not row or not row[0]:
                    continue
                row_label = row[0].lower().strip()
                
                for metric_key, pat_list in patterns.items():
                    if metric_key in seen:
                        continue
                    
                    matched = False
                    for pat in pat_list:
                        kw = pat.split(r'\s*[:=]?')[0].replace('(?:', '').replace(')', '').split('|')
                        if any(k.strip() in row_label for k in kw):
                            matched = True
                            break
                    
                    if matched:
                        # find numerical value in this row
                        for cell in row[1:]:
                            clean_cell = cell.replace(',', '').replace('₹', '').replace('$', '').strip()
                            try:
                                val = float(clean_cell)
                                seen.add(metric_key)
                                found_metrics.append({
                                    "metric_name": metric_key,
                                    "metric_display_name": display_names.get(metric_key, metric_key.title()),
                                    "metric_value": val,
                                    "source_page": page_num,
                                    "source_reference": f"Table (Page {page_num}): '{row[0]}' column value '{cell}'"
                                })
                                break
                            except ValueError:
                                continue

        # Text-based regex search for any remaining metrics
        for p in pages:
            page_num = p["page_number"]
            text = p["cleaned_text"]
            for metric_key, pat_list in patterns.items():
                if metric_key in seen:
                    continue
                for pat in pat_list:
                    m = re.search(pat, text, re.IGNORECASE)
                    if m:
                        raw_val = m.group(1).replace(',', '').replace('₹', '').replace('$', '').strip()
                        try:
                            val = float(raw_val)
                            seen.add(metric_key)
                            found_metrics.append({
                                "metric_name": metric_key,
                                "metric_display_name": display_names.get(metric_key, metric_key.title()),
                                "metric_value": val,
                                "source_page": page_num,
                                "source_reference": f"Page {page_num}: \"{m.group(0)}\""
                            })
                            break
                        except ValueError:
                            pass

        return found_metrics

    @staticmethod
    def create_document_chunks(
        pages: List[Dict[str, Any]],
        tables: List[Dict[str, Any]],
        chunk_size: int = 500
    ) -> List[Dict[str, Any]]:
        """
        Creates grounded semantic text chunks mapped to exact page numbers and table coordinates.
        """
        chunks: List[Dict[str, Any]] = []

        # Chunks from text
        for p in pages:
            page_num = p["page_number"]
            text = p["cleaned_text"]
            if not text:
                continue

            # Split into sentences or roughly chunk_size words
            words = text.split(' ')
            for i in range(0, len(words), chunk_size):
                chunk_slice = words[i:i + chunk_size]
                chunk_text = " ".join(chunk_slice)
                if len(chunk_text.strip()) > 30:
                    chunks.append({
                        "page": page_num,
                        "type": "text",
                        "content": chunk_text,
                        "char_length": len(chunk_text)
                    })

        # Chunks from tables
        for t in tables:
            page_num = t["page_number"]
            t_idx = t["table_index"]
            headers_str = " | ".join(t["headers"])
            rows_str = "\n".join([" | ".join(r) for r in t["rows"][:15]])
            table_representation = f"TABLE (Page {page_num}, Index {t_idx}):\nHeaders: {headers_str}\n{rows_str}"
            chunks.append({
                "page": page_num,
                "type": "table",
                "content": table_representation,
                "char_length": len(table_representation)
            })

        return chunks
