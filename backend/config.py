"""
config.py
Application configuration for Flask + PostgreSQL.
"""

import os
from dotenv import load_dotenv

# Load variables from .env file
load_dotenv()

class Config:
    """Base configuration for the Flask application."""

    SQLALCHEMY_DATABASE_URI = os.environ.get("DATABASE_URL")
    if not SQLALCHEMY_DATABASE_URI:
        # Fallback to a generic local DB for development ONLY if .env is missing
        SQLALCHEMY_DATABASE_URI = "postgresql://postgres:postgres@localhost:5432/lumina_db"
        
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SQLALCHEMY_ENGINE_OPTIONS = {
        "pool_pre_ping": True,
    }
