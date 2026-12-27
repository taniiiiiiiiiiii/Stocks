from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel

class DocumentResponse(BaseModel):
    id: str
    user_id: str
    company_id: str
    filename: str
    file_size_bytes: int
    reporting_period: Optional[str] = None
    document_type: str
    processing_status: str
    page_count: int
    error_message: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class DocumentDetailResponse(DocumentResponse):
    extracted_text_snippet: Optional[str] = None
    table_count: int = 0
