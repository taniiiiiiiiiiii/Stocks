import uuid
import json
from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.models.company import Company
from app.models.research import ResearchSession, ResearchMessage, AnalysisReport
from app.schemas.research import (
    ResearchQuestionRequest,
    ResearchAnswerResponse,
    ResearchSessionResponse,
    ResearchMessageResponse,
    AnalysisReportResponse,
    CitationItem
)
from app.services.auth_service import get_current_user
from app.services.research_rag_service import ResearchRAGService

router = APIRouter(prefix="/research", tags=["AI Research Assistant"])

class AskQuestionInput(BaseModel):
    company_id: str
    question: str
    session_id: Optional[str] = None
    document_ids: Optional[List[str]] = None

@router.post("/ask", response_model=ResearchAnswerResponse)
async def ask_research_question(
    req: AskQuestionInput,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    company = db.query(Company).filter(Company.id == req.company_id).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")

    if req.session_id:
        session = db.query(ResearchSession).filter(
            ResearchSession.id == req.session_id,
            ResearchSession.user_id == current_user.id
        ).first()
        if not session:
            raise HTTPException(status_code=404, detail="Research session not found")
    else:
        short_title = req.question[:45] + ("..." if len(req.question) > 45 else "")
        session = ResearchSession(
            id=str(uuid.uuid4()),
            user_id=current_user.id,
            company_id=company.id,
            title=f"{company.display_symbol}: {short_title}"
        )
        db.add(session)
        db.commit()
        db.refresh(session)

    user_msg = ResearchMessage(
        id=str(uuid.uuid4()),
        session_id=session.id,
        role="user",
        content=req.question,
    )
    db.add(user_msg)
    db.commit()

    answer_data = await ResearchRAGService.answer_question(
        db=db,
        company=company,
        user_id=current_user.id,
        query=req.question,
        document_ids=req.document_ids
    )

    assistant_msg = ResearchMessage(
        id=str(uuid.uuid4()),
        session_id=session.id,
        role="assistant",
        content=answer_data["summary"],
        citations_json=json.dumps(answer_data["citations"]),
        facts_json=json.dumps(answer_data["facts"]),
        interpretations_json=json.dumps(answer_data["interpretations"]),
    )
    db.add(assistant_msg)
    session.updated_at = datetime.utcnow()
    db.commit()

    citations = [CitationItem(**c) for c in answer_data["citations"]]

    return ResearchAnswerResponse(
        session_id=session.id,
        message_id=assistant_msg.id,
        role="assistant",
        summary=answer_data["summary"],
        facts=answer_data["facts"],
        interpretations=answer_data["interpretations"],
        positive_observations=answer_data["positive_observations"],
        potential_concerns=answer_data["potential_concerns"],
        missing_information=answer_data["missing_information"],
        citations=citations,
        uncertainty_notes="Source citations derived from official reported statements. Incomplete filings require additional corporate disclosures.",
        created_at=assistant_msg.created_at
    )

@router.get("/sessions", response_model=List[ResearchSessionResponse])
def list_research_sessions(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    rows = db.query(ResearchSession, Company).join(
        Company, ResearchSession.company_id == Company.id
    ).filter(
        ResearchSession.user_id == current_user.id
    ).order_by(ResearchSession.updated_at.desc()).all()
    
    sessions = []
    for sess, comp in rows:
        sessions.append(
            ResearchSessionResponse(
                id=sess.id,
                user_id=sess.user_id,
                company_id=sess.company_id,
                company_name=comp.name,
                company_ticker=comp.ticker,
                title=sess.title,
                created_at=sess.created_at,
                updated_at=sess.updated_at
            )
        )
    return sessions

@router.get("/sessions/{session_id}/messages", response_model=List[ResearchMessageResponse])
def get_session_messages(
    session_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    session = db.query(ResearchSession).filter(
        ResearchSession.id == session_id,
        ResearchSession.user_id == current_user.id
    ).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found or access denied")

    messages = db.query(ResearchMessage).filter(
        ResearchMessage.session_id == session_id
    ).order_by(ResearchMessage.created_at.asc()).all()

    response_items = []
    for m in messages:
        cits = []
        if m.citations_json:
            try:
                cits = [CitationItem(**c) for c in json.loads(m.citations_json)]
            except Exception:
                pass
        facts = []
        if m.facts_json:
            try:
                facts = json.loads(m.facts_json)
            except Exception:
                pass
        interps = []
        if m.interpretations_json:
            try:
                interps = json.loads(m.interpretations_json)
            except Exception:
                pass

        response_items.append(
            ResearchMessageResponse(
                id=m.id,
                session_id=m.session_id,
                role=m.role,
                content=m.content,
                citations=cits,
                facts=facts,
                interpretations=interps,
                created_at=m.created_at
            )
        )
    return response_items

@router.delete("/sessions/{session_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_research_session(
    session_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    session = db.query(ResearchSession).filter(
        ResearchSession.id == session_id,
        ResearchSession.user_id == current_user.id
    ).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found or access denied")

    db.delete(session)
    db.commit()
    return None

@router.get("/{company_id}/report", response_model=AnalysisReportResponse)
def get_financial_insights_report(
    company_id: str,
    period: Optional[str] = Query(None, description="Reporting period filter"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    company = db.query(Company).filter(Company.id == company_id).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")

    report = ResearchRAGService.generate_comprehensive_report(
        db=db,
        company=company,
        user_id=current_user.id,
        reporting_period=period
    )
    return report
