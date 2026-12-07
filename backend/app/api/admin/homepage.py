from flask import request, jsonify
from flask_jwt_extended import jwt_required
from app.api.admin import admin_bp
from app.models.banner import Banner
from app.utils.image_processor import process_uploaded_image
from app import db
from datetime import datetime

@admin_bp.route('/homepage/hero/upload', methods=['POST'])
@jwt_required()
def admin_upload_hero_image():
    """Upload a hero/banner image directly and return its URL.

    Works for both new and existing slides: upload first, then include the
    returned ``image_url`` in the create/update payload.
    """
    if 'image' not in request.files:
        return jsonify({
            'success': False,
            'error': {
                'code': 'NO_IMAGE',
                'message': 'No image file provided'
            }
        }), 400

    try:
        result = process_uploaded_image(request.files['image'], 'banners', 'shared')
    except ValueError as e:
        return jsonify({
            'success': False,
            'error': {
                'code': 'INVALID_IMAGE',
                'message': str(e)
            }
        }), 400

    return jsonify({
        'success': True,
        'data': {'image_url': result['url']}
    })

@admin_bp.route('/homepage/hero', methods=['GET'])
@jwt_required()
def admin_get_hero():
    """Get hero slides"""
    banners = Banner.query.filter_by(is_active=True).order_by(Banner.display_order).all()
    return jsonify({
        'success': True,
        'data': [b.to_dict() for b in banners]
    })

@admin_bp.route('/homepage/hero', methods=['POST'])
@jwt_required()
def admin_create_hero():
    """Create a hero slide"""
    data = request.get_json()
    
    if 'title' not in data or 'image_url' not in data:
        return jsonify({
            'success': False,
            'error': {
                'code': 'MISSING_FIELDS',
                'message': 'Title and image_url are required'
            }
        }), 400
    
    banner = Banner(
        title=data['title'],
        subtitle=data.get('subtitle'),
        image_url=data['image_url'],
        cta_text=data.get('cta_text'),
        cta_link=data.get('cta_link'),
        display_order=data.get('display_order', 0),
        is_active=data.get('is_active', True),
        start_date=datetime.fromisoformat(data['start_date']) if data.get('start_date') else None,
        end_date=datetime.fromisoformat(data['end_date']) if data.get('end_date') else None
    )
    
    db.session.add(banner)
    db.session.commit()
    
    return jsonify({
        'success': True,
        'data': banner.to_dict()
    }), 201

@admin_bp.route('/homepage/hero/<int:id>', methods=['PUT'])
@jwt_required()
def admin_update_hero(id):
    """Update a hero slide"""
    banner = Banner.query.get(id)
    if not banner:
        return jsonify({
            'success': False,
            'error': {
                'code': 'BANNER_NOT_FOUND',
                'message': 'Banner not found'
            }
        }), 404
    
    data = request.get_json()
    
    fields = ['title', 'subtitle', 'image_url', 'cta_text', 'cta_link', 
              'display_order', 'is_active']
    
    for field in fields:
        if field in data:
            setattr(banner, field, data[field])
    
    if 'start_date' in data and data['start_date']:
        banner.start_date = datetime.fromisoformat(data['start_date'])
    
    if 'end_date' in data and data['end_date']:
        banner.end_date = datetime.fromisoformat(data['end_date'])
    
    banner.updated_at = datetime.utcnow()
    db.session.commit()
    
    return jsonify({
        'success': True,
        'data': banner.to_dict()
    })

@admin_bp.route('/homepage/hero/<int:id>', methods=['DELETE'])
@jwt_required()
def admin_delete_hero(id):
    """Delete a hero slide"""
    banner = Banner.query.get(id)
    if not banner:
        return jsonify({
            'success': False,
            'error': {
                'code': 'BANNER_NOT_FOUND',
                'message': 'Banner not found'
            }
        }), 404
    
    db.session.delete(banner)
    db.session.commit()
    
    return jsonify({
        'success': True,
        'message': 'Banner deleted successfully'
    })