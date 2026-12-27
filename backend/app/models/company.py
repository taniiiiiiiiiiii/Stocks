import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime, Boolean, Text, Uuid
from app.database import Base


class Company(Base):
    __tablename__ = "companies"

    id = Column(Uuid(as_uuid=False), primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String(255), nullable=False, index=True)
    ticker = Column(String(50), nullable=False, unique=True, index=True)  # Canonical e.g. RELIANCE.NS, AAPL
    display_symbol = Column(String(50), nullable=False)
    exchange = Column(String(50), nullable=False)  # NSE, BSE, NASDAQ, NYSE
    market = Column(String(20), nullable=False, index=True)  # IN or US
    currency = Column(String(10), nullable=False)  # INR or USD
    sector = Column(String(100), nullable=True)
    industry = Column(String(100), nullable=True)
    description = Column(Text, nullable=True)
    is_demo = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
