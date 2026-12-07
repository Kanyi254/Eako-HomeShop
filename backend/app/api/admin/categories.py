# backend/app/api/admin/categories.py
from flask import request, jsonify
from flask_jwt_extended import jwt_required
from app.api.admin import admin_bp
from app.models.category import Category
from app import db
from app.utils.slug_generator import generate_unique_slug
from app.utils.image_processor import process_uploaded_image, delete_image
from datetime import datetime

@admin_bp.route('/categories', methods=['GET'])
@jwt_required()
def admin_get_categories():
    """Get all categories (admin view)"""
    categories = Category.query.order_by(
        Category.parent_id.asc(),
        Category.display_order.asc()
    ).all()

    # Build tree structure
    def build_tree(cats, parent_id=None):
        result = []
        for cat in cats:
            if cat.parent_id == parent_id:
                cat_dict = cat.to_dict()
                cat_dict['children'] = build_tree(cats, cat.id)
                result.append(cat_dict)
        return result

    tree = build_tree(categories)

    return jsonify({
        'success': True,
        'data': tree
    })

@admin_bp.route('/categories', methods=['POST'])
@jwt_required()
def admin_create_category():
    """Create a new category"""
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({
            'success': False,
            'error': {
                'code': 'INVALID_JSON',
                'message': 'Request body must be valid JSON'
            }
        }), 400

    if 'name' not in data or not data['name']:
        return jsonify({
            'success': False,
            'error': {
                'code': 'MISSING_NAME',
                'message': 'Category name is required'
            }
        }), 400

    # Check parent if provided (empty string means "no parent" -> NULL)
    parent_id = data.get('parent_id') or None
    if parent_id:
        parent = Category.query.get(parent_id)
        if not parent:
            return jsonify({
                'success': False,
                'error': {
                    'code': 'PARENT_NOT_FOUND',
                    'message': 'Parent category not found'
                }
            }), 404

    slug = generate_unique_slug(Category, data['name'])

    category = Category(
        name=data['name'],
        slug=slug,
        description=data.get('description'),
        meta_title=data.get('meta_title'),
        meta_description=data.get('meta_description'),
        image_url=data.get('image_url'),
        parent_id=parent_id,
        display_order=data.get('display_order', 0),
        is_active=data.get('is_active', True)
    )

    db.session.add(category)
    db.session.commit()

    return jsonify({
        'success': True,
        'data': category.to_dict()
    }), 201

@admin_bp.route('/categories/<int:id>', methods=['PUT'])
@jwt_required()
def admin_update_category(id):
    """Update a category"""
    category = Category.query.get(id)
    if not category:
        return jsonify({
            'success': False,
            'error': {
                'code': 'CATEGORY_NOT_FOUND',
                'message': 'Category not found'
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

    fields = ['name', 'description', 'meta_title', 'meta_description',
              'image_url', 'parent_id', 'display_order', 'is_active']

    for field in fields:
        if field in data:
            value = data[field]
            # Normalise empty parent_id to NULL so the category stays top-level
            if field == 'parent_id':
                value = value or None
            setattr(category, field, value)

    if 'name' in data and data['name'] != category.name:
        category.slug = generate_unique_slug(Category, data['name'], category.id)

    category.updated_at = datetime.utcnow()
    db.session.commit()

    return jsonify({
        'success': True,
        'data': category.to_dict()
    })

@admin_bp.route('/categories/<int:id>', methods=['DELETE'])
@jwt_required()
def admin_delete_category(id):
    """Delete a category"""
    category = Category.query.get(id)
    if not category:
        return jsonify({
            'success': False,
            'error': {
                'code': 'CATEGORY_NOT_FOUND',
                'message': 'Category not found'
            }
        }), 404

    # Check if category has children or products
    if category.children:
        return jsonify({
            'success': False,
            'error': {
                'code': 'HAS_CHILDREN',
                'message': 'Cannot delete category with subcategories'
            }
        }), 400

    if category.products.count() > 0:
        return jsonify({
            'success': False,
            'error': {
                'code': 'HAS_PRODUCTS',
                'message': 'Cannot delete category with products'
            }
        }), 400

    db.session.delete(category)
    db.session.commit()

    return jsonify({
        'success': True,
        'message': 'Category deleted successfully'
    })

@admin_bp.route('/categories/<int:id>/image', methods=['POST'])
@jwt_required()
def admin_upload_category_image(id):
    """Upload (or replace) the image for a category"""
    category = Category.query.get(id)
    if not category:
        return jsonify({
            'success': False,
            'error': {
                'code': 'CATEGORY_NOT_FOUND',
                'message': 'Category not found'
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

    try:
        result = process_uploaded_image(file, 'categories', category.id)
    except ValueError as e:
        return jsonify({
            'success': False,
            'error': {
                'code': 'INVALID_IMAGE',
                'message': str(e)
            }
        }), 400

    # Remove previous image file if it was uploaded by us
    if category.image_url:
        delete_image(category.image_url)

    category.image_url = result['url']
    category.updated_at = datetime.utcnow()
    db.session.commit()

    return jsonify({
        'success': True,
        'data': {'image_url': category.image_url}
    })

@admin_bp.route('/categories/<int:id>/image', methods=['DELETE'])
@jwt_required()
def admin_delete_category_image(id):
    """Remove the image from a category"""
    category = Category.query.get(id)
    if not category:
        return jsonify({
            'success': False,
            'error': {
                'code': 'CATEGORY_NOT_FOUND',
                'message': 'Category not found'
            }
        }), 404

    if category.image_url:
        delete_image(category.image_url)

    category.image_url = None
    category.updated_at = datetime.utcnow()
    db.session.commit()

    return jsonify({
        'success': True,
        'message': 'Category image removed'
    })
