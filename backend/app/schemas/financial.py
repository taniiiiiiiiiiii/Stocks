from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel

class FinancialMetricResponse(BaseModel):
    id: str
    company_id: str
    document_id: Optional[str] = None
    metric_name: str
    metric_display_name: str
    metric_value: float
    unit: str
    currency: str
    reporting_period: str
    period_type: str
    fiscal_year: Optional[int] = None
    fiscal_quarter: Optional[int] = None
    statement_type: str
    accounting_basis: str
    source_page: Optional[int] = None
    source_reference: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class MetricDelta(BaseModel):
    metric_name: str
    metric_display_name: str
    current_value: Optional[float] = None
    previous_value: Optional[float] = None
    unit: str
    currency: str
    absolute_change: Optional[float] = None
    percentage_change: Optional[float] = None
    direction: str  # "up", "down", "flat", "not_computable"
    notes: Optional[str] = None

class PeriodComparisonResponse(BaseModel):
    company_id: str
    company_name: str
    ticker: str
    comparison_type: str  # "QoQ", "YoY", "FY_over_FY", "Custom"
    current_period: str
    previous_period: str
    accounting_basis: str
    currency: str
    is_compatible: bool
    warnings: List[str] = []
    metrics: List[MetricDelta]
