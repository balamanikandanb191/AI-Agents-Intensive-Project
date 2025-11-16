import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'secret'
    DEBUG = True

    # --- Google Gemini AI ---
    GEMINI_API_KEY = os.environ.get('GOOGLE_API_KEY')
    if not GEMINI_API_KEY:
        raise ValueError("GOOGLE_API_KEY missing in .env")

    # FINAL WORKING MODEL (Your account supports this)
    GEMINI_MODEL_NAME = "models/gemini-2.5-flash"

    # --- MongoDB ---
    MONGO_URI = os.environ.get('MONGO_URI')
    if not MONGO_URI:
        raise ValueError("MONGO_URI missing in .env")

    MONGO_DB_NAME = "sea_agent_db"
