# backend/app/api/v1/products.py
from flask import request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.api.v1 import api_v1_bp
from app.models.product import Product
from app.models.category import Category
from app import db
from sqlalchemy import or_

@api_v1_bp.route('/products', methods=['GET'])
def get_products():
    """Get products with pagination and filters"""
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 24, type=int)
    category_id = request.args.get('category_id', type=int)
    search = request.args.get('search', '')
    featured = request.args.get('featured', '').lower() == 'true'
    new = request.args.get('new', '').lower() == 'true'
    bestseller = request.args.get('bestseller', '').lower() == 'true'

    query = Product.query.filter_by(is_published=True)

    if category_id:
        # Include subcategories
        subcategories = Category.query.filter_by(parent_id=category_id).all()
        category_ids = [category_id] + [c.id for c in subcategories]
        query = query.filter(Product.category_id.in_(category_ids))

    if search:
        query = query.filter(
            or_(
                Product.name.ilike(f'%{search}%'),
                Product.description.ilike(f'%{search}%'),
                Product.sku.ilike(f'%{search}%')
            )
        )

    if featured:
        query = query.filter_by(is_featured=True)

    if new:
        query = query.filter_by(is_new=True)

    if bestseller:
        query = query.filter_by(is_bestseller=True)

    # Order by
    order_by = request.args.get('order_by', 'created_at')
    if order_by == 'price_asc':
        query = query.order_by(Product.price.asc())
    elif order_by == 'price_desc':
        query = query.order_by(Product.price.desc())
    else:
        query = query.order_by(Product.created_at.desc())

    pagination = query.paginate(page=page, per_page=per_page, error_out=False)

    return jsonify({
        'success': True,
        'data': {
            'products': [p.to_dict() for p in pagination.items],
            'pagination': {
                'current_page': pagination.page,
                'per_page': pagination.per_page,
                'total': pagination.total,
                'pages': pagination.pages,
                'has_next': pagination.has_next,
                'has_prev': pagination.has_prev
            }
        }
    })

@api_v1_bp.route('/products/<slug>', methods=['GET'])
def get_product(slug):
    """Get single product by slug"""
    product = Product.query.filter_by(slug=slug, is_published=True).first()

    if not product:
        return jsonify({
            'success': False,
            'error': {
                'code': 'PRODUCT_NOT_FOUND',
                'message': 'Product not found'
            }
        }), 404

    # Increment view count
    product.increment_view_count()

    return jsonify({
        'success': True,
        'data': product.to_dict()
    })

@api_v1_bp.route('/products/<slug>/related', methods=['GET'])
def get_related_products(slug):
    """Get related products"""
    product = Product.query.filter_by(slug=slug, is_published=True).first()

    if not product:
        return jsonify({
            'success': False,
            'error': {
                'code': 'PRODUCT_NOT_FOUND',
                'message': 'Product not found'
            }
        }), 404

    # Get products from same category
    related = Product.query.filter(
        Product.category_id == product.category_id,
        Product.id != product.id,
        Product.is_published == True
    ).limit(8).all()

    return jsonify({
        'success': True,
        'data': [p.to_dict() for p in related]
    })

@api_v1_bp.route('/products/search', methods=['GET'])
def search_products():
    """Search products"""
    q = request.args.get('q', '')

    if not q or len(q) < 2:
        return jsonify({
            'success': True,
            'data': []
        })

    products = Product.query.filter(
        or_(
            Product.name.ilike(f'%{q}%'),
            Product.description.ilike(f'%{q}%')
        ),
        Product.is_published == True
    ).limit(20).all()

    return jsonify({
        'success': True,
        'data': [p.to_dict() for p in products]
    })
