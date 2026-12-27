import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime, Float, Integer, ForeignKey, Uuid
from app.database import Base


class FinancialMetric(Base):
    __tablename__ = "financial_metrics"

    id = Column(Uuid(as_uuid=False), primary_key=True, default=lambda: str(uuid.uuid4()))
    company_id = Column(Uuid(as_uuid=False), ForeignKey("companies.id", ondelete="CASCADE"), nullable=False, index=True)
    document_id = Column(Uuid(as_uuid=False), ForeignKey("financial_documents.id", ondelete="SET NULL"), nullable=True, index=True)
    metric_name = Column(String(100), nullable=False, index=True)  # revenue, operating_profit, net_profit, eps, etc.
    metric_display_name = Column(String(150), nullable=False)
    metric_value = Column(Float, nullable=False)
    unit = Column(String(50), default="Crore")  # "Crore", "Million", "Billion", "Per Share", "%"
    currency = Column(String(10), nullable=False)  # INR or USD
    reporting_period = Column(String(50), nullable=False, index=True)  # "Q3 FY24", "FY23", "Q2 2024"
    period_type = Column(String(20), nullable=False)  # "Quarterly", "Annual"
    fiscal_year = Column(Integer, nullable=True)
    fiscal_quarter = Column(Integer, nullable=True)  # 1, 2, 3, 4
    statement_type = Column(String(50), nullable=False)  # "Income Statement", "Balance Sheet", "Cash Flow"
    accounting_basis = Column(String(30), default="Consolidated")  # "Consolidated" or "Standalone"
    source_page = Column(Integer, nullable=True)
    source_reference = Column(String(500), nullable=True)  # e.g. "Table 4.1 Consolidated Statement of Profit & Loss, Row 12"
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
