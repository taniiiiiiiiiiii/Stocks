import os
import sys
import pytest
from pathlib import Path

# Add backend directory to path
backend_dir = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(backend_dir))

# Set test environment
test_db_path = backend_dir / "test_stocksage.db"
os.environ["DATABASE_URL"] = f"sqlite:///{test_db_path.as_posix()}"
os.environ["ENVIRONMENT"] = "testing"

from app.database import engine, Base, SessionLocal, init_db
from app.data.seed_companies import seed_canonical_companies

@pytest.fixture(scope="session", autouse=True)
def setup_test_database():
    init_db()
    with SessionLocal() as session:
        seed_canonical_companies(session)
    yield
    # Cleanup after test suite
    if test_db_path.exists():
        try:
            test_db_path.unlink()
        except Exception:
            pass

@pytest.fixture(scope="function")
def db_session():
    with SessionLocal() as session:
        yield session
