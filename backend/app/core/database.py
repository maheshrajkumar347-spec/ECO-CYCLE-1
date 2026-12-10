import os
import logging
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from app.core.config import settings

logger = logging.getLogger(__name__)

# Determine database engine URL
db_url = settings.DATABASE_URL
if settings.MYSQL_URL:
    try:
        test_engine = create_engine(settings.MYSQL_URL, pool_pre_ping=True)
        with test_engine.connect():
            db_url = settings.MYSQL_URL
            logger.info("Successfully connected to MySQL server.")
    except Exception as e:
        logger.warning(f"MySQL connection failed ({e}). Falling back to SQLite: {settings.DATABASE_URL}")

connect_args = {"check_same_thread": False} if "sqlite" in db_url else {}

engine = create_engine(
    db_url,
    connect_args=connect_args,
    echo=False
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
