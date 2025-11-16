import google.generativeai as genai
from config import Config
import json

# Configure Gemini (new API)
genai.configure(api_key=Config.GEMINI_API_KEY)

class AIAgentService:
    def __init__(self):
        # Use the correct model supported by your account
        self.model = genai.GenerativeModel(Config.GEMINI_MODEL_NAME)

    def _call_gemini(self, prompt, expect_json=False):
        """Internal helper to call Gemini safely."""
        try:
            if expect_json:
                response = self.model.generate_content(
                    prompt,
                    generation_config={
                        "response_mime_type": "application/json"
                    }
                )
            else:
                response = self.model.generate_content(prompt)

            return response.text

        except Exception as e:
            print(f"Error calling Gemini API: {e}")
            return None

    # ----------------------------------------------------
    # EVENT EXTRACTION (Main Fix here)
    # ----------------------------------------------------
    def extract_event_details(self, content: str):
        """Extract structured event data from text."""

        prompt = f"""
        You are an Event Extraction Agent.

        IMPORTANT RULES:
        - Return ONLY a single JSON object.
        - DO NOT return a list.
        - DO NOT return arrays.
        - DO NOT return ```json blocks.
        - If any field missing, fill with "N/A".

        The JSON MUST be:

        {{
          "eventName": "string",
          "date": "string",
          "time": "string",
          "venue": "string",
          "organizer": "string",
          "eligibility": "string",
          "registrationLink": "string",
          "prizeDetails": "string",
          "summary": "string"
        }}

        INPUT:
        {content}
        """

        json_string = self._call_gemini(prompt, expect_json=True)

        if not json_string:
            return None

        try:
            data = json.loads(json_string)

            # If Gemini mistakenly returns a list → take first item
            if isinstance(data, list):
                data = data[0]

            return data

        except Exception as e:
            print("JSON parse error:", e)
            print("Received:", json_string)
            return None

    # ----------------------------------------------------
    # CONTENT GENERATION
    # ----------------------------------------------------
    def generate_announcement_content(self, event_data: dict, content_type: str):
        event_summary = f"""
        Event: {event_data.get('eventName')}
        Date: {event_data.get('date')}
        Time: {event_data.get('time')}
        Venue: {event_data.get('venue')}
        Organizer: {event_data.get('organizer')}
        Summary: {event_data.get('summary')}
        Register at: {event_data.get('registrationLink')}
        Prizes: {event_data.get('prizeDetails')}
        """

        if content_type == "caption":
            prompt = f"Create a short Instagram caption for this event:\n{event_summary}"
        else:
            prompt = f"Create a professional email announcement for this event:\n{event_summary}"

        return self._call_gemini(prompt)

    # ----------------------------------------------------
    # CHAT INTENT PROCESSING
    # ----------------------------------------------------
    def process_chat_query(self, query: str):
        """NLU Engine for chat."""

        prompt = f"""
        You are an NLU engine.
        Return ONLY JSON.

        Extract:
        - intent
        - category
        - timeframe
        - event_name
        - content_type
        - confidence

        Query: "{query}"
        """

        json_string = self._call_gemini(prompt, expect_json=True)

        try:
            data = json.loads(json_string)

            # If NLU returns a list accidentally
            if isinstance(data, list):
                data = data[0]

            return data

        except:
            return {"intent": "unknown", "parameters": {}, "confidence": "low"}
