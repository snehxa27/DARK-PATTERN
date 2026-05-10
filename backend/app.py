"""
app.py
Dark Pattern Intelligence — Flask Backend
Entry point: python app.py
"""

import sys
import os

# Ensure project root is in path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from flask import Flask, jsonify
from flask_cors import CORS
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from config import Config
from db import db
from models import Scan
from routes.analyze import analyze_bp
from routes.data_routes import data_bp


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    db.init_app(app)

    # Enable CORS for React frontend
    CORS(
        app,
        resources={
            r"/*": {
                "origins": [
                    "http://localhost:3000",
                    "http://127.0.0.1:3000",
                    "http://localhost:5173",
                    "http://127.0.0.1:5173",
                    "http://localhost:8080",
                    "http://127.0.0.1:8080",
                    "chrome-extension://*"
                ]
            }
        }
    )

    # Register routes
    app.register_blueprint(analyze_bp)
    app.register_blueprint(data_bp)

    # Health check route
    @app.route("/health", methods=["GET"])
    def health():
        return jsonify({
            "status": "ok",
            "service": "Dark Pattern Intelligence"
        })

    @app.route("/test-db", methods=["GET"])
    def test_db():
        try:
            db.session.execute(text("SELECT 1"))
            scan_count = db.session.query(Scan).count()

            return jsonify(
                {
                    "status": "success",
                    "message": "Database connection is working.",
                    "database": "lumina_db",
                    "table": Scan.__tablename__,
                    "scan_count": scan_count,
                }
            )
        except SQLAlchemyError as exc:
            db.session.rollback()
            return jsonify(
                {
                    "status": "error",
                    "message": "Database connection failed.",
                    "details": str(exc),
                }
            ), 500

    # Error handlers
    @app.errorhandler(404)
    def not_found(_):
        return jsonify({"error": "Endpoint not found."}), 404

    @app.errorhandler(405)
    def method_not_allowed(_):
        return jsonify({"error": "Method not allowed."}), 405

    with app.app_context():
        db.create_all()

    return app


if __name__ == "__main__":
    application = create_app()

    print("\n🚀 Dark Pattern Intelligence backend running!")
    print("👉 URL: http://localhost:5001")
    print("👉 POST /analyze  -- analyze text for dark patterns")
    print("👉 POST /rewrite  -- rewrite text into a transparent version")
    print("👉 GET  /health   -- service health check\n")
    print("👉 GET  /test-db  -- verify PostgreSQL connectivity\n")

    # Run on port 5001 to avoid macOS AirPlay conflict
    application.run(
        host="0.0.0.0",
        port=5001,
        debug=True
    )
