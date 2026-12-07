# backend/app/models/service.py
from app import db
from datetime import datetime

class InteriorService(db.Model):
    __tablename__ = 'interior_services'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    slug = db.Column(db.String(120), unique=True, nullable=False)
    description = db.Column(db.Text)
    benefits = db.Column(db.Text)
    process = db.Column(db.Text)
    is_published = db.Column(db.Boolean, default=True)
    display_order = db.Column(db.Integer, default=0)
    meta_title = db.Column(db.String(160))
    meta_description = db.Column(db.String(320))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    images = db.relationship('ServiceImage', backref='service', lazy='dynamic', cascade='all, delete-orphan')

    def to_dict(self, include_images=True):
        data = {
            'id': self.id,
            'name': self.name,
            'slug': self.slug,
            'description': self.description,
            'benefits': self.benefits,
            'process': self.process,
            'is_published': self.is_published,
            'display_order': self.display_order,
            'meta_title': self.meta_title,
            'meta_description': self.meta_description,
            'created_at': self.created_at.isoformat()
        }

        if include_images:
            data['images'] = [img.to_dict() for img in self.images.order_by('display_order')]

        return data

    def __repr__(self):
        return f'<InteriorService {self.name}>'

class ServiceImage(db.Model):
    __tablename__ = 'interior_service_images'

    id = db.Column(db.Integer, primary_key=True)
    service_id = db.Column(db.Integer, db.ForeignKey('interior_services.id'), nullable=False)
    image_url = db.Column(db.String(255), nullable=False)
    alt_text = db.Column(db.String(200))
    display_order = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'image_url': self.image_url,
            'alt_text': self.alt_text,
            'display_order': self.display_order
        }
