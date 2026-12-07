from flask import request, jsonify
from flask_jwt_extended import jwt_required
from app.api.admin import admin_bp
from app.models.product import Product, ProductImage, ProductSpecification
from app.models.category import Category
from app import db
from app.utils.slug_generator import generate_unique_slug
from app.utils.image_processor import process_uploaded_image, delete_image
from datetime import datetime

@admin_bp.route('/products', methods=['GET'])
@jwt_required()
def admin_get_products():
    """Get all products (admin view)"""
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 50, type=int)
    search = request.args.get('search', '')
    category_id = request.args.get('category_id', type=int)
    status = request.args.get('status', '')  # published, draft, all
    
    query = Product.query
    
    if search:
        query = query.filter(
            Product.name.ilike(f'%{search}%') |
            Product.sku.ilike(f'%{search}%')
        )
    
    if category_id:
        query = query.filter_by(category_id=category_id)
    
    if status == 'published':
        query = query.filter_by(is_published=True)
    elif status == 'draft':
        query = query.filter_by(is_published=False)
    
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
                'pages': pagination.pages
            }
        }
    })

@admin_bp.route('/products/<int:id>', methods=['GET'])
@jwt_required()
def admin_get_product(id):
    """Get a single product (admin view)"""
    product = Product.query.get(id)
    if not product:
        return jsonify({
            'success': False,
            'error': {
                'code': 'PRODUCT_NOT_FOUND',
                'message': 'Product not found'
            }
        }), 404
    
    return jsonify({
        'success': True,
        'data': product.to_dict()
    })

@admin_bp.route('/products', methods=['POST'])
@jwt_required()
def admin_create_product():
    """Create a new product"""
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({
            'success': False,
            'error': {
                'code': 'INVALID_JSON',
                'message': 'Request body must be valid JSON'
            }
        }), 400

    # Validate required fields
    required_fields = ['name', 'category_id']
    for field in required_fields:
        if field not in data or data[field] in (None, ''):
            return jsonify({
                'success': False,
                'error': {
                    'code': 'MISSING_FIELD',
                    'message': f'Missing required field: {field}'
                }
            }), 400
    
    # Check category exists
    category = Category.query.get(data['category_id'])
    if not category:
        return jsonify({
            'success': False,
            'error': {
                'code': 'CATEGORY_NOT_FOUND',
                'message': 'Category not found'
            }
        }), 404
    
    # Generate slug
    slug = generate_unique_slug(Product, data['name'])
    
    # Create product
    product = Product(
        name=data['name'],
        slug=slug,
        sku=data.get('sku'),
        category_id=data['category_id'],
        description=data.get('description'),
        price=data.get('price'),
        sale_price=data.get('sale_price'),
        is_price_on_request=data.get('is_price_on_request', False),
        price_display=data.get('price_display'),
        availability=data.get('availability', 'in_stock'),
        dimensions=data.get('dimensions'),
        material=data.get('material'),
        colour=data.get('colour'),
        features=data.get('features'),
        specifications=data.get('specifications'),
        is_featured=data.get('is_featured', False),
        is_new=data.get('is_new', False),
        is_bestseller=data.get('is_bestseller', False),
        is_published=data.get('is_published', True),
        meta_title=data.get('meta_title'),
        meta_description=data.get('meta_description')
    )
    
    db.session.add(product)
    db.session.commit()
    
    return jsonify({
        'success': True,
        'data': product.to_dict()
    }), 201

@admin_bp.route('/products/<int:id>', methods=['PUT'])
@jwt_required()
def admin_update_product(id):
    """Update a product"""
    product = Product.query.get(id)
    if not product:
        return jsonify({
            'success': False,
            'error': {
                'code': 'PRODUCT_NOT_FOUND',
                'message': 'Product not found'
            }
        }), 404
    
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({
            'success': False,
            'error': {
                'code': 'INVALID_JSON',
                'message': 'Request body must be valid JSON'
            }
        }), 400

    # Update fields
    fields = [
        'name', 'sku', 'category_id', 'description', 'price', 'sale_price',
        'is_price_on_request', 'price_display', 'availability', 'dimensions',
        'material', 'colour', 'features', 'specifications', 'is_featured',
        'is_new', 'is_bestseller', 'is_published', 'meta_title', 'meta_description'
    ]
    
    for field in fields:
        if field in data:
            setattr(product, field, data[field])
    
    # Update slug if name changed
    if 'name' in data and data['name'] != product.name:
        product.slug = generate_unique_slug(Product, data['name'], product.id)
    
    product.updated_at = datetime.utcnow()
    db.session.commit()
    
    return jsonify({
        'success': True,
        'data': product.to_dict()
    })

@admin_bp.route('/products/<int:id>', methods=['DELETE'])
@jwt_required()
def admin_delete_product(id):
    """Delete a product"""
    product = Product.query.get(id)
    if not product:
        return jsonify({
            'success': False,
            'error': {
                'code': 'PRODUCT_NOT_FOUND',
                'message': 'Product not found'
            }
        }), 404
    
    # Delete associated images from filesystem
    for image in product.images:
        delete_image(image.image_url)
    
    db.session.delete(product)
    db.session.commit()
    
    return jsonify({
        'success': True,
        'message': 'Product deleted successfully'
    })

@admin_bp.route('/products/<int:id>/images', methods=['POST'])
@jwt_required()
def admin_upload_product_image(id):
    """Upload an image for a product"""
    product = Product.query.get(id)
    if not product:
        return jsonify({
            'success': False,
            'error': {
                'code': 'PRODUCT_NOT_FOUND',
                'message': 'Product not found'
            }
        }), 404

    if 'image' not in request.files:
        return jsonify({
            'success': False,
            'error': {
                'code': 'NO_IMAGE',
                'message': 'No image file provided'
            }
        }), 400

    file = request.files['image']

    # Process and save image
    try:
        result = process_uploaded_image(
            file,
            'products',
            product.id
        )
    except ValueError as e:
        return jsonify({
            'success': False,
            'error': {
                'code': 'INVALID_IMAGE',
                'message': str(e)
            }
        }), 400

    # First image becomes the primary image
    is_first = ProductImage.query.filter_by(product_id=product.id).count() == 0
    image = ProductImage(
        product_id=product.id,
        image_url=result['url'],
        alt_text=result.get('alt_text', product.name),
        display_order=ProductImage.query.filter_by(product_id=product.id).count(),
        is_primary=is_first
    )

    db.session.add(image)
    db.session.commit()

    return jsonify({
        'success': True,
        'data': image.to_dict()
    })

@admin_bp.route('/products/images/<int:image_id>', methods=['DELETE'])
@jwt_required()
def admin_delete_product_image(image_id):
    """Delete a product image"""
    image = ProductImage.query.get(image_id)
    if not image:
        return jsonify({
            'success': False,
            'error': {
                'code': 'IMAGE_NOT_FOUND',
                'message': 'Image not found'
            }
        }), 404

    delete_image(image.image_url)
    db.session.delete(image)
    db.session.commit()

    return jsonify({
        'success': True,
        'message': 'Image deleted successfully'
    })