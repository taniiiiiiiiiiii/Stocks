from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel

class CitationItem(BaseModel):
    document_id: Optional[str] = None
    document_name: Optional[str] = None
    page: Optional[int] = None
    reporting_period: Optional[str] = None
    source_excerpt: str
    verified: bool = True

class ResearchQuestionRequest(BaseModel):
    question: str
    session_id: Optional[str] = None
    document_ids: Optional[List[str]] = None

class ResearchAnswerResponse(BaseModel):
    session_id: str
    message_id: str
    role: str = "assistant"
    summary: str
    facts: List[str] = []
    interpretations: List[str] = []
    positive_observations: List[str] = []
    potential_concerns: List[str] = []
    missing_information: List[str] = []
    citations: List[CitationItem] = []
    uncertainty_notes: Optional[str] = None
    created_at: datetime

class ResearchSessionResponse(BaseModel):
    id: str
    user_id: str
    company_id: str
    company_name: Optional[str] = None
    company_ticker: Optional[str] = None
    title: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class ResearchMessageResponse(BaseModel):
    id: str
    session_id: str
    role: str
    content: str
    citations: List[CitationItem] = []
    facts: List[str] = []
    interpretations: List[str] = []
    created_at: datetime

class AnalysisReportResponse(BaseModel):
    id: str
    company_id: str
    reporting_period: Optional[str] = None
    overview: str
    revenue_performance: str
    profitability_changes: str
    debt_and_liquidity: str
    cash_flow_observations: str
    positive_developments: List[str] = []
    potential_concerns: List[str] = []
    changes_from_previous_periods: List[str] = []
    missing_or_inconsistent_info: List[str] = []
    sources_used: List[CitationItem] = []
    disclaimer: str
    created_at: datetime
