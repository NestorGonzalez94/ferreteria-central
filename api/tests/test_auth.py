import jwt
import pytest
from fastapi import HTTPException
from fastapi.security import HTTPAuthorizationCredentials
from app.auth import current_user, require_admin
from app.config import settings


def test_current_user_decodes_valid_token():
    token = jwt.encode({"email": "cliente@example.com"}, settings.jwt_secret, algorithm="HS256")
    user = current_user(HTTPAuthorizationCredentials(scheme="Bearer", credentials=token))
    assert user["email"] == "cliente@example.com"


def test_require_admin_rejects_regular_user():
    with pytest.raises(HTTPException) as error:
        require_admin({"email": "cliente@example.com", "is_admin": False})
    assert error.value.status_code == 403
