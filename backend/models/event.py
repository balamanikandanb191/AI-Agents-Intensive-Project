from bson import ObjectId

# This is a helper/validator, not a strict ORM model
class Event:
    @staticmethod
    def structure():
        """Defines the expected JSON structure for an event."""
        return {
            "eventName": "Unknown",
            "date": "TBA",
            "time": "TBA",
            "venue": "TBA",
            "organizer": "Unknown",
            "eligibility": "All are welcome",
            "registrationLink": "",
            "prizeDetails": "N/A",
            "summary": "No summary available."
        }

    @staticmethod
    def validate(data):
        """Validates and sanitizes incoming event data (e.g., from AI)."""
        base = Event.structure()
        
        # Ensure keys exist and have correct types (basic check)
        for key in base:
            if key not in data or not isinstance(data[key], str):
                data[key] = base[key]
                
        # Simple cleanup
        data['eventName'] = data.get('eventName', 'Untitled Event').strip()
        data['summary'] = data.get('summary', 'No summary.').strip()
        
        return data