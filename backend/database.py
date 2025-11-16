from pymongo import MongoClient
from config import Config

# Initialize MongoDB client
try:
    client = MongoClient(Config.MONGO_URI)
    db = client[Config.MONGO_DB_NAME]
    events_collection = db["events"]
    
    # Test connection
    client.server_info()
    print("MongoDB connection successful.")
except Exception as e:
    print(f"Error connecting to MongoDB: {e}")
    # In a real app, you might want to exit or handle this more gracefully
    client = None
    db = None
    events_collection = None

def get_db():
    """Returns the database instance."""
    return db

def get_events_collection():
    """Returns the events collection instance."""
    return events_collection