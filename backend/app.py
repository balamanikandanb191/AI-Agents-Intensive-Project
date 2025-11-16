from flask import Flask, jsonify
from flask_cors import CORS
from config import Config
from database import get_db

# Import blueprints
from routes.event_routes import event_bp
from routes.agent_routes import agent_bp

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    # Enable CORS for all routes and origins
    CORS(app, resources={r"/api/*": {"origins": "*"}})

    # Check database connection
    if get_db() is None:
        print("CRITICAL: Database connection not established. Exiting.")
        exit(1) # Exit if no DB connection

    # Register blueprints with a URL prefix
    app.register_blueprint(event_bp, url_prefix='/api')
    app.register_blueprint(agent_bp, url_prefix='/api/agent')

    # Simple health check endpoint
    @app.route('/api/health')
    def health_check():
        return jsonify({"status": "healthy", "database": "connected"}), 200

    # Global error handlers
    @app.errorhandler(404)
    def not_found(error):
        return jsonify({"error": "Not Found"}), 404

    @app.errorhandler(500)
    def internal_server(error):
        return jsonify({"error": "Internal Server Error"}), 500

    return app

if __name__ == '__main__':
    app = create_app()
    app.run(debug=Config.DEBUG, host='0.0.0.0', port=5001)