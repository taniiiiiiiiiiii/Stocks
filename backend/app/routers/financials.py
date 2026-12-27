from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.company import Company
from app.models.financial import FinancialMetric
from app.schemas.financial import FinancialMetricResponse, PeriodComparisonResponse
from app.services.financial_calc_engine import FinancialCalculationEngine

router = APIRouter(prefix="/financials", tags=["Financials & Metrics"])

class ComparePeriodsRequest(BaseModel):
    current_period: str
    previous_period: str
    comparison_type: str = "YoY"
    accounting_basis: Optional[str] = "Consolidated"

@router.get("/{company_id}/metrics", response_model=List[FinancialMetricResponse])
def get_company_metrics(
    company_id: str,
    period: Optional[str] = Query(None, description="Optional period filter"),
    statement_type: Optional[str] = Query(None, description="Statement type filter"),
    db: Session = Depends(get_db)
):
    q = db.query(FinancialMetric).filter(FinancialMetric.company_id == company_id)
    if period:
        q = q.filter(FinancialMetric.reporting_period == period)
    if statement_type:
        q = q.filter(FinancialMetric.statement_type == statement_type)
    
    return q.order_by(FinancialMetric.fiscal_year.desc(), FinancialMetric.fiscal_quarter.desc()).all()

@router.get("/{company_id}/periods", response_model=List[str])
def get_company_periods(
    company_id: str,
    db: Session = Depends(get_db)
):
    rows = db.query(FinancialMetric.reporting_period).filter(
        FinancialMetric.company_id == company_id
    ).distinct().all()
    return [r[0] for r in rows if r[0]]

@router.post("/{company_id}/compare", response_model=PeriodComparisonResponse)
def compare_company_periods(
    company_id: str,
    req: ComparePeriodsRequest,
    db: Session = Depends(get_db)
):
    company = db.query(Company).filter(Company.id == company_id).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")

    curr_query = db.query(FinancialMetric).filter(
        FinancialMetric.company_id == company_id,
        FinancialMetric.reporting_period == req.current_period
    )
    if req.accounting_basis:
        curr_query = curr_query.filter(FinancialMetric.accounting_basis == req.accounting_basis)
    curr_metrics_list = curr_query.all()

    prev_query = db.query(FinancialMetric).filter(
        FinancialMetric.company_id == company_id,
        FinancialMetric.reporting_period == req.previous_period
    )
    if req.accounting_basis:
        prev_query = prev_query.filter(FinancialMetric.accounting_basis == req.accounting_basis)
    prev_metrics_list = prev_query.all()

    if not curr_metrics_list and not prev_metrics_list:
        raise HTTPException(
            status_code=400,
            detail=f"No financial records found for periods '{req.current_period}' or '{req.previous_period}'."
        )

    curr_dict = {m.metric_name: m.metric_value for m in curr_metrics_list}
    prev_dict = {m.metric_name: m.metric_value for m in prev_metrics_list}

    curr_meta = {
        "currency": curr_metrics_list[0].currency if curr_metrics_list else company.currency,
        "unit": curr_metrics_list[0].unit if curr_metrics_list else "Crore",
        "accounting_basis": curr_metrics_list[0].accounting_basis if curr_metrics_list else req.accounting_basis,
        "period_type": curr_metrics_list[0].period_type if curr_metrics_list else "Quarterly",
    }

    prev_meta = {
        "currency": prev_metrics_list[0].currency if prev_metrics_list else company.currency,
        "unit": prev_metrics_list[0].unit if prev_metrics_list else "Crore",
        "accounting_basis": prev_metrics_list[0].accounting_basis if prev_metrics_list else req.accounting_basis,
        "period_type": prev_metrics_list[0].period_type if prev_metrics_list else "Quarterly",
    }

    comparison = FinancialCalculationEngine.compare_periods(
        company_id=company.id,
        company_name=company.name,
        ticker=company.ticker,
        current_period=req.current_period,
        previous_period=req.previous_period,
        current_metrics=curr_dict,
        previous_metrics=prev_dict,
        current_meta=curr_meta,
        previous_meta=prev_meta,
        comparison_type=req.comparison_type
    )

    return comparison
