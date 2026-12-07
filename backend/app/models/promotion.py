# backend/app/models/promotion.py
from app import db
from datetime import datetime

class Promotion(db.Model):
    __tablename__ = 'promotions'

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    # Short callout shown as a badge, e.g. "30% OFF" or "CHRISTMAS SALE".
    discount_text = db.Column(db.String(60))
    image_url = db.Column(db.String(255))
    cta_text = db.Column(db.String(50))
    cta_link = db.Column(db.String(255))
    display_order = db.Column(db.Integer, default=0)
    is_active = db.Column(db.Boolean, default=True)
    start_date = db.Column(db.DateTime)
    end_date = db.Column(db.DateTime)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'description': self.description,
            'discount_text': self.discount_text,
            'image_url': self.image_url,
            'cta_text': self.cta_text,
            'cta_link': self.cta_link,
            'display_order': self.display_order,
            'is_active': self.is_active,
            'start_date': self.start_date.isoformat() if self.start_date else None,
            'end_date': self.end_date.isoformat() if self.end_date else None
        }

    def __repr__(self):
        return f'<Promotion {self.title}>'
