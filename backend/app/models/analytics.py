from app import db
from datetime import datetime

class AnalyticsEvent(db.Model):
    __tablename__ = 'analytics_events'

    id = db.Column(db.Integer, primary_key=True)
    event_type = db.Column(db.String(50), nullable=False)
    entity_type = db.Column(db.String(50))
    entity_id = db.Column(db.Integer)
    user_agent = db.Column(db.Text)
    ip_address = db.Column(db.String(45))
    referrer = db.Column(db.String(255))
    session_id = db.Column(db.String(100))
    event_metadata = db.Column(db.JSON)  # Changed from 'metadata' to 'event_metadata'
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'event_type': self.event_type,
            'entity_type': self.entity_type,
            'entity_id': self.entity_id,
            'user_agent': self.user_agent,
            'ip_address': self.ip_address,
            'referrer': self.referrer,
            'session_id': self.session_id,
            'event_metadata': self.event_metadata,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class WhatsAppClick(db.Model):
    __tablename__ = 'whatsapp_clicks'

    id = db.Column(db.Integer, primary_key=True)
    source_page = db.Column(db.String(100))
    entity_type = db.Column(db.String(50))
    entity_id = db.Column(db.Integer)
    session_id = db.Column(db.String(100))
    user_agent = db.Column(db.Text)
    ip_address = db.Column(db.String(45))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'source_page': self.source_page,
            'entity_type': self.entity_type,
            'entity_id': self.entity_id,
            'session_id': self.session_id,
            'user_agent': self.user_agent,
            'ip_address': self.ip_address,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
