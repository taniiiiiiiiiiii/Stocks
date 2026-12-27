from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.database import get_db
from app.models.company import Company
from app.models.document import FinancialDocument
from app.models.financial import FinancialMetric
from app.models.watchlist import Watchlist
from app.models.user import User
from app.schemas.company import CompanyResponse, CompanyDetailResponse
from app.services.auth_service import get_optional_user

router = APIRouter(prefix="/companies", tags=["Companies"])

@router.get("/", response_model=List[CompanyResponse])
def list_companies(
    query: Optional[str] = Query(None, description="Search term for name or ticker"),
    market: Optional[str] = Query(None, description="Market filter: 'IN' or 'US'"),
    db: Session = Depends(get_db)
):
    q = db.query(Company)
    if market:
        q = q.filter(Company.market == market.upper())
    if query:
        search_pat = f"%{query.strip()}%"
        q = q.filter(
            or_(
                Company.name.ilike(search_pat),
                Company.ticker.ilike(search_pat),
                Company.display_symbol.ilike(search_pat),
                Company.sector.ilike(search_pat),
            )
        )
    return q.order_by(Company.name.asc()).all()

@router.get("/symbol/{ticker}", response_model=CompanyDetailResponse)
def get_company_by_symbol(
    ticker: str,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_user)
):
    clean_ticker = ticker.strip().upper()
    company = db.query(Company).filter(
        or_(
            Company.ticker.ilike(clean_ticker),
            Company.display_symbol.ilike(clean_ticker)
        )
    ).first()
    if not company:
        raise HTTPException(status_code=404, detail=f"Company with symbol '{ticker}' not found.")

    latest_metric = db.query(FinancialMetric).filter(
        FinancialMetric.company_id == company.id
    ).order_by(FinancialMetric.created_at.desc()).first()
    latest_period = latest_metric.reporting_period if latest_metric else None

    doc_count = 0
    in_watchlist = False
    if current_user:
        doc_count = db.query(FinancialDocument).filter(
            FinancialDocument.company_id == company.id,
            FinancialDocument.user_id == current_user.id
        ).count()

        in_watchlist = db.query(Watchlist).filter(
            Watchlist.company_id == company.id,
            Watchlist.user_id == current_user.id
        ).first() is not None

    return CompanyDetailResponse(
        id=company.id,
        name=company.name,
        ticker=company.ticker,
        display_symbol=company.display_symbol,
        exchange=company.exchange,
        market=company.market,
        currency=company.currency,
        sector=company.sector,
        industry=company.industry,
        description=company.description,
        is_demo=company.is_demo,
        created_at=company.created_at,
        latest_period=latest_period,
        document_count=doc_count,
        in_watchlist=in_watchlist
    )

@router.get("/{company_id}", response_model=CompanyDetailResponse)
def get_company_by_id(
    company_id: str,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_user)
):
    company = db.query(Company).filter(Company.id == company_id).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company not found.")

    latest_metric = db.query(FinancialMetric).filter(
        FinancialMetric.company_id == company.id
    ).order_by(FinancialMetric.created_at.desc()).first()
    latest_period = latest_metric.reporting_period if latest_metric else None

    doc_count = 0
    in_watchlist = False
    if current_user:
        doc_count = db.query(FinancialDocument).filter(
            FinancialDocument.company_id == company.id,
            FinancialDocument.user_id == current_user.id
        ).count()

        in_watchlist = db.query(Watchlist).filter(
            Watchlist.company_id == company.id,
            Watchlist.user_id == current_user.id
        ).first() is not None

    return CompanyDetailResponse(
        id=company.id,
        name=company.name,
        ticker=company.ticker,
        display_symbol=company.display_symbol,
        exchange=company.exchange,
        market=company.market,
        currency=company.currency,
        sector=company.sector,
        industry=company.industry,
        description=company.description,
        is_demo=company.is_demo,
        created_at=company.created_at,
        latest_period=latest_period,
        document_count=doc_count,
        in_watchlist=in_watchlist
    )
