import uuid
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.database import get_db
from app.models.user import User
from app.models.company import Company
from app.models.watchlist import Watchlist
from app.schemas.watchlist import WatchlistCreate, WatchlistUpdate, WatchlistResponse
from app.schemas.company import CompanyResponse
from app.services.auth_service import get_current_user

router = APIRouter(prefix="/watchlist", tags=["Watchlist"])

@router.get("/", response_model=List[WatchlistResponse])
def get_user_watchlist(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    rows = db.query(Watchlist, Company).join(
        Company, Watchlist.company_id == Company.id
    ).filter(
        Watchlist.user_id == current_user.id
    ).order_by(Watchlist.created_at.desc()).all()

    items = []
    for wl, comp in rows:
        items.append(
            WatchlistResponse(
                id=wl.id,
                user_id=wl.user_id,
                company_id=wl.company_id,
                company=CompanyResponse.model_validate(comp),
                notes=wl.notes,
                target_price=wl.target_price,
                created_at=wl.created_at,
                updated_at=wl.updated_at
            )
        )
    return items

@router.post("/", response_model=WatchlistResponse, status_code=status.HTTP_201_CREATED)
def add_to_watchlist(
    item_in: WatchlistCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    company = db.query(Company).filter(Company.id == item_in.company_id).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")

    existing = db.query(Watchlist).filter(
        Watchlist.user_id == current_user.id,
        Watchlist.company_id == item_in.company_id
    ).first()
    if existing:
        return WatchlistResponse(
            id=existing.id,
            user_id=existing.user_id,
            company_id=existing.company_id,
            company=CompanyResponse.model_validate(company),
            notes=existing.notes,
            target_price=existing.target_price,
            created_at=existing.created_at,
            updated_at=existing.updated_at
        )

    wl = Watchlist(
        id=str(uuid.uuid4()),
        user_id=current_user.id,
        company_id=item_in.company_id,
        notes=item_in.notes,
        target_price=item_in.target_price
    )
    db.add(wl)
    db.commit()
    db.refresh(wl)

    return WatchlistResponse(
        id=wl.id,
        user_id=wl.user_id,
        company_id=wl.company_id,
        company=CompanyResponse.model_validate(company),
        notes=wl.notes,
        target_price=wl.target_price,
        created_at=wl.created_at,
        updated_at=wl.updated_at
    )

@router.patch("/{watchlist_id}", response_model=WatchlistResponse)
def update_watchlist_item(
    watchlist_id: str,
    item_in: WatchlistUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    wl = db.query(Watchlist).filter(
        Watchlist.id == watchlist_id,
        Watchlist.user_id == current_user.id
    ).first()
    if not wl:
        raise HTTPException(status_code=404, detail="Watchlist entry not found")

    if item_in.notes is not None:
        wl.notes = item_in.notes
    if item_in.target_price is not None:
        wl.target_price = item_in.target_price

    db.commit()
    db.refresh(wl)

    company = db.query(Company).filter(Company.id == wl.company_id).first()

    return WatchlistResponse(
        id=wl.id,
        user_id=wl.user_id,
        company_id=wl.company_id,
        company=CompanyResponse.model_validate(company),
        notes=wl.notes,
        target_price=wl.target_price,
        created_at=wl.created_at,
        updated_at=wl.updated_at
    )

@router.delete("/{id_or_company_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_from_watchlist(
    id_or_company_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    wl = db.query(Watchlist).filter(
        Watchlist.user_id == current_user.id,
        or_(
            Watchlist.id == id_or_company_id,
            Watchlist.company_id == id_or_company_id
        )
    ).first()
    if not wl:
        raise HTTPException(status_code=404, detail="Watchlist entry not found")

    db.delete(wl)
    db.commit()
    return None
