import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime, Integer, Text, ForeignKey, Uuid
from app.database import Base


class FinancialDocument(Base):
    __tablename__ = "financial_documents"

    id = Column(Uuid(as_uuid=False), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(Uuid(as_uuid=False), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    company_id = Column(Uuid(as_uuid=False), ForeignKey("companies.id", ondelete="CASCADE"), nullable=False, index=True)
    filename = Column(String(255), nullable=False)
    storage_path = Column(String(500), nullable=False)
    file_size_bytes = Column(Integer, nullable=False)
    file_hash = Column(String(64), nullable=True)
    reporting_period = Column(String(50), nullable=True)  # e.g., "Q3 FY2024", "FY2023"
    document_type = Column(String(50), nullable=False)  # "Annual Report", "Quarterly Results", "Investor Presentation"
    processing_status = Column(String(50), default="Uploaded")  # Uploaded, Extracting Text, Extracting Tables, Validating Metrics, Completed, Failed
    page_count = Column(Integer, default=0)
    extracted_text = Column(Text, nullable=True)
    extracted_tables_json = Column(Text, nullable=True)  # JSON-encoded array of extracted tables
    error_message = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
