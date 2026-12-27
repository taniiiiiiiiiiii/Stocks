from datetime import datetime
from typing import Optional
from pydantic import BaseModel
from app.schemas.company import CompanyResponse

class WatchlistCreate(BaseModel):
    company_id: str
    notes: Optional[str] = None
    target_price: Optional[float] = None

class WatchlistUpdate(BaseModel):
    notes: Optional[str] = None
    target_price: Optional[float] = None

class WatchlistResponse(BaseModel):
    id: str
    user_id: str
    company_id: str
    company: CompanyResponse
    notes: Optional[str] = None
    target_price: Optional[float] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
