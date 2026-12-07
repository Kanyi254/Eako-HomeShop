# backend/app/models/category.py
from app import db
from datetime import datetime

class Category(db.Model):
    __tablename__ = 'categories'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    slug = db.Column(db.String(120), unique=True, nullable=False)
    description = db.Column(db.Text)
    meta_title = db.Column(db.String(160))
    meta_description = db.Column(db.String(320))
    image_url = db.Column(db.String(255))
    parent_id = db.Column(db.Integer, db.ForeignKey('categories.id'))
    display_order = db.Column(db.Integer, default=0)
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    parent = db.relationship('Category', remote_side=[id], backref='children')
    products = db.relationship('Product', backref='category_ref', lazy='dynamic')

    def to_dict(self, include_children=False):
        data = {
            'id': self.id,
            'name': self.name,
            'slug': self.slug,
            'description': self.description,
            'meta_title': self.meta_title,
            'meta_description': self.meta_description,
            'image_url': self.image_url,
            'parent_id': self.parent_id,
            'display_order': self.display_order,
            'is_active': self.is_active
        }

        if include_children:
            data['children'] = [child.to_dict() for child in self.children if child.is_active]

        return data

    def __repr__(self):
        return f'<Category {self.name}>'
