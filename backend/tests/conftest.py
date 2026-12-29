import os

# These must be set before the app is imported, because it reads them at import.
# By default the tests use a throwaway in-memory database. GitHub Actions sets
# TEST_DATABASE_URL to run them on a real PostgreSQL. Tables are dropped after
# every test, so never point it at a database you want to keep.
TEST_DATABASE_URL = os.getenv("TEST_DATABASE_URL", "sqlite:///:memory:")
os.environ["DATABASE_URL"] = TEST_DATABASE_URL
os.environ["AUTH_SECRET_KEY"] = "test-secret-key-for-pytest-0123456789"

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.core.config import settings
from app.db.session import Base, get_db
from app.main import app

if TEST_DATABASE_URL.startswith("sqlite"):
    # One shared connection, or every connection would get its own empty database.
    engine = create_engine(
        TEST_DATABASE_URL, connect_args={"check_same_thread": False}, poolclass=StaticPool
    )
else:
    engine = create_engine(settings.database_url)

TestingSessionLocal = sessionmaker(bind=engine)


@pytest.fixture
def db_session():
    Base.metadata.create_all(bind=engine)
    session = TestingSessionLocal()
    yield session
    session.close()
    Base.metadata.drop_all(bind=engine)


@pytest.fixture
def client(db_session):
    app.dependency_overrides[get_db] = lambda: db_session
    yield TestClient(app)
    app.dependency_overrides.clear()


def sign_up(client, email):
    """Create an account, sign in, and return the header that proves who it is."""
    client.post("/v1/api/auth/register", json={"email": email, "password": "password123"})
    login = client.post(
        "/v1/api/auth/login", data={"username": email, "password": "password123"}
    )
    return {"Authorization": f"Bearer {login.json()['access_token']}"}


@pytest.fixture
def auth_headers(client):
    return sign_up(client, "test@example.com")


@pytest.fixture
def other_user_headers(client):
    return sign_up(client, "someone-else@example.com")
