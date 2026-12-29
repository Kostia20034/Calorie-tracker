import pytest

from app.core.config import get_database_url


@pytest.mark.parametrize("prefix", ["postgres://", "postgresql://"])
def test_postgres_link_from_the_host_gets_the_driver_name(monkeypatch, prefix):
    monkeypatch.setenv("DATABASE_URL", f"{prefix}user:pass@host:5432/railway")

    assert get_database_url() == "postgresql+psycopg://user:pass@host:5432/railway"


def test_local_file_is_used_when_no_database_is_set(monkeypatch):
    monkeypatch.delenv("DATABASE_URL", raising=False)

    assert get_database_url() == "sqlite:///./local.db"
