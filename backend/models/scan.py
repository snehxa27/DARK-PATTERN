"""
models/scan.py
Scan model — stores dark-pattern analysis results.
"""

from datetime import datetime, timezone
from db import db


class Scan(db.Model):
    __tablename__ = "scans"

    id = db.Column(db.Integer, primary_key=True)
    text = db.Column(db.Text, nullable=False)
    risk_level = db.Column(db.String(50), nullable=False, default="low")
    ethics_score = db.Column(db.Float, nullable=False, default=0.0)
    created_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
    )

    def to_dict(self):
        """Serialize the scan to a JSON-friendly dict."""
        return {
            "id": self.id,
            "text": self.text,
            "risk_level": self.risk_level,
            "ethics_score": self.ethics_score,
            "created_at": self.created_at.isoformat(),
        }

    def __repr__(self):
        return f"<Scan id={self.id} risk={self.risk_level}>"
