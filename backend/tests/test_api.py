import sys
import uuid
from pathlib import Path
backend_dir = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(backend_dir))

import pytest
import asyncio
from app.database import SessionLocal, init_db
from app.data.seed_companies import seed_canonical_companies
from app.routers.auth import register, login, get_me
from app.routers.companies import list_companies, get_company_by_symbol
from app.routers.financials import compare_company_periods, ComparePeriodsRequest
from app.routers.watchlist import add_to_watchlist, get_user_watchlist
from app.routers.research import ask_research_question, AskQuestionInput, list_research_sessions, get_financial_insights_report
from app.routers.comparison import compare_multiple_companies, MultiCompanyComparisonRequest
from app.schemas.auth import UserRegister, UserLogin
from app.schemas.watchlist import WatchlistCreate

def test_api_router_user_journey(db_session):
    asyncio.run(run_journey(db_session))

async def run_journey(db_session):
    print("Step 1: Register user")
    test_email = f"analyst_{uuid.uuid4().hex[:8]}@stocksage.ai"
    user_in = UserRegister(
        email=test_email,
        password="SecurePassword123!",
        full_name="Senior Equity Analyst",
        preferred_market="IN"
    )
    reg_res = register(user_in, db_session)
    assert reg_res.access_token is not None
    user = reg_res.user
    assert user.email == test_email

    print("Step 2: Login user")
    login_in = UserLogin(email=test_email, password="SecurePassword123!")
    login_res = login(login_in, db_session)
    assert login_res.access_token is not None

    print("Step 3: Search companies")
    companies = list_companies(query="Reliance", market=None, db=db_session)
    assert len(companies) >= 1
    rel = next(c for c in companies if "RELIANCE" in c.ticker)
    rel_id = rel.id

    print("Step 4: Get company detail")
    from app.models.user import User
    user_obj = db_session.query(User).filter(User.id == user.id).first()
    rel_detail = get_company_by_symbol("RELIANCE.NS", db_session, current_user=user_obj)
    assert rel_detail.ticker == "RELIANCE.NS"

    print("Step 5: Period comparison")
    comp_req = ComparePeriodsRequest(
        current_period="Q3 FY24",
        previous_period="Q3 FY23",
        comparison_type="YoY",
        accounting_basis="Consolidated"
    )
    comp_res = compare_company_periods(rel_id, comp_req, db_session)
    assert comp_res.is_compatible is True
    assert len(comp_res.metrics) > 0
    rev_delta = next(m for m in comp_res.metrics if m.metric_name == "revenue")
    assert rev_delta.direction == "up"

    print("Step 6: Add to watchlist")
    wl_in = WatchlistCreate(
        company_id=rel_id,
        notes="High-conviction portfolio research note.",
        target_price=3200.0
    )
    wl_res = add_to_watchlist(wl_in, user_obj, db_session)
    assert wl_res.company_id == rel_id

    print("Step 7: Query watchlist")
    user_wl = get_user_watchlist(user_obj, db_session)
    assert len(user_wl) >= 1
    assert any(w.company.ticker == "RELIANCE.NS" for w in user_wl)

    print("Step 8: Ask research question")
    q_in = AskQuestionInput(
        company_id=rel_id,
        question="What was the revenue and operating profit reported for Q3 FY24?"
    )
    ans = await ask_research_question(q_in, user_obj, db_session)
    assert ans.summary != ""
    assert len(ans.citations) > 0
    assert ans.citations[0].page is not None

    print("Step 9: Research sessions")
    sessions = list_research_sessions(user_obj, db_session)
    assert len(sessions) >= 1

    print("Step 10: Multi-company comparison")
    aapl_comps = list_companies(query="AAPL", market=None, db=db_session)
    assert len(aapl_comps) >= 1
    aapl_id = aapl_comps[0].id

    multi_req = MultiCompanyComparisonRequest(company_ids=[rel_id, aapl_id])
    multi_res = compare_multiple_companies(multi_req, db_session)
    assert multi_res.currencies_match is False
    assert len(multi_res.warnings) >= 1

    print("Step 11: 10-point analysis report")
    rep = get_financial_insights_report(rel_id, "Q3 FY24", user_obj, db_session)
    assert "revenue_performance" in rep.model_dump()
    assert rep.disclaimer != ""
    print("ALL API USER JOURNEY STEPS PASSED SUCCESSFULLY!")

if __name__ == "__main__":
    init_db()
    with SessionLocal() as s:
        seed_canonical_companies(s)
        asyncio.run(run_journey(s))
