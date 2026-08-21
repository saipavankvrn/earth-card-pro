import os

class Config:
    # Key for signing sessions/cookies
    SECRET_KEY = os.environ.get('SECRET_KEY', 'soilsmart-session-secret-change-me')
    
    # Key for JWT signing
    JWT_SECRET_KEY = os.environ.get('JWT_SECRET_KEY', 'soilsmart-jwt-secret-change-me')
    
    # Database configuration
    # Default to SQLite soilsmart.db inside the backend directory if not provided
    BASE_DIR = os.path.abspath(os.path.dirname(os.path.dirname(__file__)))
    default_db_uri = f"sqlite:///{os.path.join(BASE_DIR, 'soilsmart.db')}"
    
    SQLALCHEMY_DATABASE_URI = os.environ.get('DATABASE_URL', default_db_uri)
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # Optional settings for production
    JWT_ACCESS_TOKEN_EXPIRES = 86400  # 24 hours
