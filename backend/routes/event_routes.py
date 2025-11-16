from flask import Blueprint, request, jsonify
from services.event_service import EventService

event_bp = Blueprint('event_routes', __name__)
event_service = EventService()

@event_bp.route('/events', methods=['GET'])
def get_events():
    """Get all events, with optional filters."""
    # This is a simple implementation.
    # In a real app, you'd parse query params for filters.
    events = event_service.get_all_events()
    return jsonify(events), 200

@event_bp.route('/events/<string:event_id>', methods=['GET'])
def get_event(event_id):
    """Get a single event by its ID."""
    event = event_service.get_event_by_id(event_id)
    if event:
        return jsonify(event), 200
    return jsonify({"error": "Event not found"}), 404

@event_bp.route('/events', methods=['POST'])
def create_manual_event():
    """Manually create a new event (e.g., from a form)."""
    data = request.json
    if not data or "eventName" not in data:
        return jsonify({"error": "Missing event data"}), 400
    
    event_id = event_service.create_event(data)
    return jsonify({"message": "Event created", "eventId": event_id}), 201

@event_bp.route('/events/<string:event_id>', methods=['DELETE'])
def delete_event(event_id):
    """Delete an event."""
    if event_service.delete_event(event_id):
        return jsonify({"message": "Event deleted"}), 200
    return jsonify({"error": "Event not found or could not be deleted"}), 404