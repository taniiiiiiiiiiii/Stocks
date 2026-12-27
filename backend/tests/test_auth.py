import pytest
from app.services.auth_service import get_password_hash, verify_password, create_access_token
from jose import jwt
from app.config import settings

def test_password_hashing_and_verification():
    password = "Secur3Password!2024"
    hashed = get_password_hash(password)
    assert hashed != password
    assert verify_password(password, hashed) is True
    assert verify_password("WrongPassword", hashed) is False

def test_jwt_token_creation_and_payload():
    user_id = "test-user-uuid-123"
    token = create_access_token(data={"sub": user_id})
    assert isinstance(token, str)
    assert len(token) > 20

    payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
    assert payload["sub"] == user_id
    assert "exp" in payload
