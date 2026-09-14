import os

# Point the app at a throwaway SQLite file before any app modules import
# settings, so tests never touch resq.db (the real dev database).
os.environ["DATABASE_URL"] = "sqlite:///./test_resq.db"
os.environ["UPLOAD_DIR"] = "test_uploads"
os.environ["SECRET_KEY"] = "test-secret-key-not-for-production"

import shutil

import pytest
from fastapi.testclient import TestClient

from app.database import Base, engine
from app.main import app

TEST_DB_PATH = "./test_resq.db"
TEST_UPLOAD_DIR = "test_uploads"


@pytest.fixture(autouse=True)
def _fresh_database():
    """Recreate all tables before every test so tests never see each other's data."""
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)


@pytest.fixture(scope="session", autouse=True)
def _cleanup_files():
    yield
    for path in (TEST_DB_PATH, TEST_UPLOAD_DIR):
        if os.path.isdir(path):
            shutil.rmtree(path, ignore_errors=True)
        elif os.path.exists(path):
            os.remove(path)


@pytest.fixture()
def client():
    return TestClient(app)


def register_and_login(client, *, role="victim", email=None, password="password123"):
    email = email or f"{role}-{os.urandom(4).hex()}@example.com"
    client.post(
        "/api/auth/register",
        json={
            "full_name": f"Test {role.title()}",
            "phone": "1234567890",
            "email": email,
            "password": password,
            "role": role,
        },
    )
    login_resp = client.post(
        "/api/auth/login",
        data={"username": email, "password": password},
    )
    token = login_resp.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}, email
