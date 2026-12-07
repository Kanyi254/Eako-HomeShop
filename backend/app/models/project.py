# backend/app/models/project.py
from app import db
from datetime import datetime

class Project(db.Model):
    __tablename__ = 'projects'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(200), nullable=False)
    slug = db.Column(db.String(220), unique=True, nullable=False)
    category = db.Column(db.String(50))
    location = db.Column(db.String(100))
    description = db.Column(db.Text)
    completion_date = db.Column(db.Date)
    is_featured = db.Column(db.Boolean, default=False)
    is_published = db.Column(db.Boolean, default=True)
    meta_title = db.Column(db.String(160))
    meta_description = db.Column(db.String(320))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    images = db.relationship('ProjectImage', backref='project', lazy='dynamic', cascade='all, delete-orphan')

    def to_dict(self, include_images=True):
        data = {
            'id': self.id,
            'name': self.name,
            'slug': self.slug,
            'category': self.category,
            'location': self.location,
            'description': self.description,
            'completion_date': self.completion_date.isoformat() if self.completion_date else None,
            'is_featured': self.is_featured,
            'is_published': self.is_published,
            'meta_title': self.meta_title,
            'meta_description': self.meta_description,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat()
        }

        if include_images:
            data['images'] = [img.to_dict() for img in self.images.order_by('display_order')]

        return data

    def __repr__(self):
        return f'<Project {self.name}>'

class ProjectImage(db.Model):
    __tablename__ = 'project_images'

    id = db.Column(db.Integer, primary_key=True)
    project_id = db.Column(db.Integer, db.ForeignKey('projects.id'), nullable=False)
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
