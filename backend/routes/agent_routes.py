from flask import Blueprint, request, jsonify
from services.ai_agent_service import AIAgentService
from services.document_parser import DocumentParser
from services.event_service import EventService

agent_bp = Blueprint('agent_routes', __name__)
ai_service = AIAgentService()
parser_service = DocumentParser()
event_service = EventService()


# ---------------------------------------------------------
# EXTRACT EVENT (FINAL FIXED VERSION)
# ---------------------------------------------------------
@agent_bp.route('/extract-event', methods=['POST'])
def extract_event():
    input_type = request.form.get('type')
    content = None

    try:
        # -----------------------------
        # 1. Handle input types
        # -----------------------------
        if input_type == 'text':
            content = request.form.get('text')
            if not content:
                return jsonify({"error": "No text provided"}), 400

        elif input_type == 'url':
            url = request.form.get('url')
            if not url:
                return jsonify({"error": "No URL provided"}), 400
            content = parser_service.parse(url=url)

        elif input_type == 'pdf':
            if 'file' not in request.files:
                return jsonify({"error": "No file uploaded"}), 400
            file = request.files['file']
            if file.filename == '':
                return jsonify({"error": "No file selected"}), 400
            content = parser_service.parse(file=file)

        else:
            return jsonify({"error": "Invalid input type"}), 400

        if not content:
            return jsonify({"error": "Failed to parse input content"}), 500

        # -----------------------------
        # 2. Extract event data using AI
        # -----------------------------
        event_data = ai_service.extract_event_details(content)
        if not event_data:
            return jsonify({"error": "AI agent failed to extract event details"}), 500

        # -----------------------------
        # 3. Save to database
        # -----------------------------
        event_id = event_service.create_event(event_data)

        # -----------------------------
        # 4. FIX: remove or convert MongoDB ObjectId
        # -----------------------------
        if "_id" in event_data:
            event_data["_id"] = str(event_data["_id"])

        # -----------------------------
        # 5. Return success response
        # -----------------------------
        return jsonify({
            "message": "Event extracted and saved successfully",
            "eventId": str(event_id),
            "data": event_data
        }), 201

    except Exception as e:
        print(f"Error in /extract-event: {e}")
        return jsonify({"error": "An internal server error occurred"}), 500



# ---------------------------------------------------------
# CHAT HANDLER
# ---------------------------------------------------------
@agent_bp.route('/chat', methods=['POST'])
def chat_handler():
    data = request.json
    query = data.get('query')

    if not query:
        return jsonify({"error": "No query provided"}), 400

    intent_data = ai_service.process_chat_query(query)
    intent = intent_data.get('intent')
    params = intent_data.get('parameters', {})
    response_message = ""

    try:
        if intent == 'general_greeting':
            response_message = "Hello! How can I help you with your events today?"

        elif intent == 'filter_events':
            filters = {}
            if params.get('category'):
                filters['category'] = params['category']

            events = event_service.get_all_events(filters)
            if not events:
                response_message = "No events found."
            else:
                names = ", ".join([e['eventName'] for e in events])
                response_message = f"Found {len(events)} event(s): {names}"

        elif intent == 'get_summary':
            event_name = params.get('event_name')
            if not event_name:
                response_message = "Please specify the event name."
            else:
                event = event_service.get_event_by_name(event_name)
                if not event:
                    response_message = f"No event found named '{event_name}'."
                else:
                    response_message = f"Summary of {event['eventName']}: {event['summary']}"

        elif intent == 'generate_content':
            event_name = params.get('event_name')
            content_type = params.get('content_type', 'caption')

            if not event_name:
                response_message = "Which event do you want content for?"
            else:
                event = event_service.get_event_by_name(event_name)
                if not event:
                    response_message = f"No event found: {event_name}"
                else:
                    generated = ai_service.generate_announcement_content(event, content_type)
                    response_message = f"Generated {content_type}:\n\n{generated}"

        else:
            response_message = "I can help with finding events, summarizing events, or generating content."

        return jsonify({"response": response_message, "intent": intent_data})

    except Exception as e:
        print(f"Error in chat handler: {e}")
        return jsonify({"error": "An error occurred while processing your request."}), 500



# ---------------------------------------------------------
# GENERATE CONTENT
# ---------------------------------------------------------
@agent_bp.route('/generate-content', methods=['POST'])
def generate_content():
    data = request.json
    event_id = data.get('eventId')
    content_type = data.get('contentType')

    if not event_id or not content_type:
        return jsonify({"error": "eventId and contentType are required"}), 400

    event = event_service.get_event_by_id(event_id)
    if not event:
        return jsonify({"error": "Event not found"}), 404

    content = ai_service.generate_announcement_content(event, content_type)
    if not content:
        return jsonify({"error": "Failed to generate content"}), 500

    return jsonify({"content": content}) 
