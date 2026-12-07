# backend/app/models/product.py
from app import db
from datetime import datetime

class Product(db.Model):
    __tablename__ = 'products'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(200), nullable=False)
    slug = db.Column(db.String(220), unique=True, nullable=False)
    sku = db.Column(db.String(50), unique=True)
    category_id = db.Column(db.Integer, db.ForeignKey('categories.id'))
    description = db.Column(db.Text)
    price = db.Column(db.Numeric(12, 2))
    sale_price = db.Column(db.Numeric(12, 2))
    is_price_on_request = db.Column(db.Boolean, default=False)
    price_display = db.Column(db.String(50))
    availability = db.Column(db.Enum('in_stock', 'pre_order', 'out_of_stock', name='availability_types'), default='in_stock')
    dimensions = db.Column(db.String(100))
    material = db.Column(db.String(100))
    colour = db.Column(db.String(50))
    features = db.Column(db.Text)
    specifications = db.Column(db.JSON)
    is_featured = db.Column(db.Boolean, default=False)
    is_new = db.Column(db.Boolean, default=False)
    is_bestseller = db.Column(db.Boolean, default=False)
    view_count = db.Column(db.Integer, default=0)
    whatsapp_clicks = db.Column(db.Integer, default=0)
    is_published = db.Column(db.Boolean, default=True)
    meta_title = db.Column(db.String(160))
    meta_description = db.Column(db.String(320))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    category = db.relationship('Category', backref='products_ref')
    images = db.relationship('ProductImage', backref='product', lazy='dynamic', cascade='all, delete-orphan')
    specifications_list = db.relationship('ProductSpecification', backref='product', lazy='dynamic', cascade='all, delete-orphan')

    def to_dict(self, include_images=True, include_specs=True):
        data = {
            'id': self.id,
            'name': self.name,
            'slug': self.slug,
            'sku': self.sku,
            'category_id': self.category_id,
            'category_name': self.category.name if self.category else None,
            'description': self.description,
            'price': float(self.price) if self.price else None,
            'sale_price': float(self.sale_price) if self.sale_price else None,
            'is_price_on_request': self.is_price_on_request,
            'price_display': self.price_display,
            'availability': self.availability,
            'dimensions': self.dimensions,
            'material': self.material,
            'colour': self.colour,
            'features': self.features,
            'is_featured': self.is_featured,
            'is_new': self.is_new,
            'is_bestseller': self.is_bestseller,
            'view_count': self.view_count,
            'whatsapp_clicks': self.whatsapp_clicks,
            'is_published': self.is_published,
            'meta_title': self.meta_title,
            'meta_description': self.meta_description,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat()
        }

        if include_images:
            data['images'] = [img.to_dict() for img in self.images.order_by('display_order')]

        if include_specs:
            data['specifications'] = [spec.to_dict() for spec in self.specifications_list.order_by('display_order')]

        return data

    def increment_view_count(self):
        self.view_count += 1
        db.session.commit()

    def increment_whatsapp_clicks(self):
        self.whatsapp_clicks += 1
        db.session.commit()

    def __repr__(self):
        return f'<Product {self.name}>'

class ProductImage(db.Model):
    __tablename__ = 'product_images'

    id = db.Column(db.Integer, primary_key=True)
    product_id = db.Column(db.Integer, db.ForeignKey('products.id'), nullable=False)
    image_url = db.Column(db.String(255), nullable=False)
    alt_text = db.Column(db.String(200))
    display_order = db.Column(db.Integer, default=0)
    is_primary = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'image_url': self.image_url,
            'alt_text': self.alt_text,
            'display_order': self.display_order,
            'is_primary': self.is_primary
        }

class ProductSpecification(db.Model):
    __tablename__ = 'product_specifications'

    id = db.Column(db.Integer, primary_key=True)
    product_id = db.Column(db.Integer, db.ForeignKey('products.id'), nullable=False)
    spec_key = db.Column(db.String(50), nullable=False)
    spec_value = db.Column(db.Text, nullable=False)
    display_order = db.Column(db.Integer, default=0)

    def to_dict(self):
        return {
            'id': self.id,
            'key': self.spec_key,
            'value': self.spec_value,
            'display_order': self.display_order
        }
