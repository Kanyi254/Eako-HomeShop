# backend/app/api/v1/categories.py
from flask import request, jsonify
from app.api.v1 import api_v1_bp
from app.models.category import Category

@api_v1_bp.route('/categories', methods=['GET'])
def get_categories():
    """Get all active categories"""
    parent_id = request.args.get('parent_id', type=int)
    include_children = request.args.get('include_children', 'false').lower() == 'true'

    query = Category.query.filter_by(is_active=True)

    if parent_id is not None:
        query = query.filter_by(parent_id=parent_id)
    else:
        # Get root categories
        query = query.filter_by(parent_id=None)

    categories = query.order_by(Category.display_order).all()

    if include_children:
        data = [c.to_dict(include_children=True) for c in categories]
    else:
        data = [c.to_dict() for c in categories]

    return jsonify({
        'success': True,
        'data': data
    })

@api_v1_bp.route('/categories/<slug>', methods=['GET'])
def get_category(slug):
    """Get category by slug with products"""
    category = Category.query.filter_by(slug=slug, is_active=True).first()

    if not category:
        return jsonify({
            'success': False,
            'error': {
                'code': 'CATEGORY_NOT_FOUND',
                'message': 'Category not found'
            }
        }), 404

    return jsonify({
        'success': True,
        'data': category.to_dict(include_children=True)
    })
