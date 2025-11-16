from database import get_events_collection
from bson import ObjectId
from models.event import Event
import datetime

class EventService:
    """Handles all business logic for CRUD operations on events."""

    def __init__(self):
        self.collection = get_events_collection()

    def create_event(self, event_data):
        """Creates a new event after validation."""
        validated_data = Event.validate(event_data)
        validated_data["createdAt"] = datetime.datetime.now(datetime.UTC)
        result = self.collection.insert_one(validated_data)
        return str(result.inserted_id)

    def get_all_events(self, filters=None):
        """Retrieves all events, optionally applying filters."""
        query = {}
        if filters:
            if filters.get("category"):
                # Simple text search for category in summary or name
                query["$or"] = [
                    {"eventName": {"$regex": filters["category"], "$options": "i"}},
                    {"summary": {"$regex": filters["category"], "$options": "i"}},
                    {"eligibility": {"$regex": filters["category"], "$options": "i"}}
                ]
            
            # Note: Timeframe filtering would require parsing the 'date' string,
            # which is complex. For a V1, we'll keep it simple.
            # A V2 would store dates as ISODate objects.
            
        events = list(self.collection.find(query).sort("createdAt", -1))
        for event in events:
            event["_id"] = str(event["_id"])
        return events

    def get_event_by_id(self, event_id):
        """Finds a single event by its MongoDB ObjectId."""
        try:
            oid = ObjectId(event_id)
            event = self.collection.find_one({"_id": oid})
            if event:
                event["_id"] = str(event["_id"])
                return event
            return None
        except Exception:
            return None
            
    def get_event_by_name(self, event_name):
        """Finds a single event by its name (case-insensitive regex)."""
        try:
            event = self.collection.find_one({"eventName": {"$regex": f"^{event_name}$", "$options": "i"}})
            if event:
                event["_id"] = str(event["_id"])
                return event
            return None
        except Exception:
            return None

    def delete_event(self, event_id):
        """Deletes an event by its ID."""
        try:
            oid = ObjectId(event_id)
            result = self.collection.delete_one({"_id": oid})
            return result.deleted_count > 0
        except Exception:
            return False