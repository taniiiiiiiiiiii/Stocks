from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel

class CompanyBase(BaseModel):
    name: str
    ticker: str
    display_symbol: str
    exchange: str
    market: str
    currency: str
    sector: Optional[str] = None
    industry: Optional[str] = None
    description: Optional[str] = None
    is_demo: bool = False

class CompanyResponse(CompanyBase):
    id: str
    created_at: datetime

    class Config:
        from_attributes = True

class CompanyDetailResponse(CompanyResponse):
    latest_period: Optional[str] = None
    document_count: int = 0
    in_watchlist: bool = False
