"""
SQLAlchemy engine/session setup.

Uses SQLite for the initial prototype (see app/config.py -> DATABASE_URL).
Swapping to Postgres/MySQL later only requires changing that URL, since all
models use standard SQLAlchemy types.
"""
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

from app.config import settings

# check_same_thread is only needed for SQLite, since FastAPI may access the
# same connection from different threads within a single request lifecycle.
connect_args = (
    {"check_same_thread": False} if settings.database_url.startswith("sqlite") else {}
)

engine = create_engine(settings.database_url, connect_args=connect_args)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


def get_db():
    """FastAPI dependency that yields a DB session and always closes it."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
