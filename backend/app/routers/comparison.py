from typing import List, Dict, Any, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.company import Company
from app.models.financial import FinancialMetric
from app.services.financial_calc_engine import compute_margin

router = APIRouter(prefix="/comparison", tags=["Company Comparison"])

class MultiCompanyComparisonRequest(BaseModel):
    company_ids: List[str]

class CompanyComparisonColumn(BaseModel):
    company_id: str
    company_name: str
    ticker: str
    exchange: str
    market: str
    currency: str
    sector: Optional[str] = None
    reporting_period: Optional[str] = None
    accounting_basis: str
    metrics: Dict[str, Optional[float]]
    unit: str

class MultiCompanyComparisonResponse(BaseModel):
    is_compatible: bool
    currencies_match: bool
    warnings: List[str] = []
    companies: List[CompanyComparisonColumn]

@router.post("/multi", response_model=MultiCompanyComparisonResponse)
def compare_multiple_companies(
    req: MultiCompanyComparisonRequest,
    db: Session = Depends(get_db)
):
    if len(req.company_ids) < 2 or len(req.company_ids) > 4:
        raise HTTPException(
            status_code=400,
            detail="Please select between 2 and 4 companies for comparison."
        )

    companies = db.query(Company).filter(Company.id.in_(req.company_ids)).all()
    if len(companies) != len(req.company_ids):
        raise HTTPException(status_code=404, detail="One or more specified companies were not found.")

    columns: List[CompanyComparisonColumn] = []
    currencies = set()
    warnings: List[str] = []

    for comp in companies:
        currencies.add(comp.currency)
        
        metrics_list = db.query(FinancialMetric).filter(
            FinancialMetric.company_id == comp.id
        ).order_by(FinancialMetric.created_at.desc()).all()

        latest_period = metrics_list[0].reporting_period if metrics_list else "N/A"
        basis = metrics_list[0].accounting_basis if metrics_list else "Consolidated"
        unit = metrics_list[0].unit if metrics_list else ("Crore" if comp.currency == "INR" else "Million")

        period_metrics = {m.metric_name: m.metric_value for m in metrics_list if m.reporting_period == latest_period}

        rev = period_metrics.get("revenue")
        op = period_metrics.get("operating_profit")
        pat = period_metrics.get("net_profit")

        op_margin = period_metrics.get("operating_margin")
        if op_margin is None and rev and op:
            op_margin = compute_margin(op, rev)

        net_margin = period_metrics.get("net_margin")
        if net_margin is None and rev and pat:
            net_margin = compute_margin(pat, rev)

        metrics_map: Dict[str, Optional[float]] = {
            "revenue": rev,
            "operating_profit": op,
            "net_profit": pat,
            "operating_margin": op_margin,
            "net_margin": net_margin,
            "eps": period_metrics.get("eps"),
            "total_debt": period_metrics.get("total_debt"),
            "cash_and_equivalents": period_metrics.get("cash_and_equivalents"),
        }

        columns.append(
            CompanyComparisonColumn(
                company_id=comp.id,
                company_name=comp.name,
                ticker=comp.ticker,
                exchange=comp.exchange,
                market=comp.market,
                currency=comp.currency,
                sector=comp.sector,
                reporting_period=latest_period,
                accounting_basis=basis,
                metrics=metrics_map,
                unit=unit
            )
        )

    currencies_match = len(currencies) == 1
    if not currencies_match:
        curr_list = ", ".join(currencies)
        warnings.append(
            f"Cross-currency comparison warning: Selected companies report in multiple currencies ({curr_list}). Absolute figures (revenue, profit, debt) cannot be directly equated without currency conversion."
        )

    markets = {c.market for c in columns}
    if len(markets) > 1:
        warnings.append("Cross-market comparison: Regulatory reporting cycles and tax treatments differ between India and US markets.")

    return MultiCompanyComparisonResponse(
        is_compatible=currencies_match,
        currencies_match=currencies_match,
        warnings=warnings,
        companies=columns
    )
