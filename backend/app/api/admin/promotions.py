# backend/app/api/admin/promotions.py
from flask import request, jsonify
from flask_jwt_extended import jwt_required
from app.api.admin import admin_bp
from app.models.promotion import Promotion
from app import db
from app.utils.image_processor import process_uploaded_image
from datetime import datetime


def _parse_date(value):
    """Parse an ISO datetime string, returning None for empty values."""
    if not value:
        return None
    try:
        return datetime.fromisoformat(value)
    except (TypeError, ValueError):
        return None


@admin_bp.route('/promotions', methods=['GET'])
@jwt_required()
def admin_get_promotions():
    """Get all promotions (admin view, including inactive ones)"""
    promotions = Promotion.query.order_by(Promotion.display_order.asc()).all()
    return jsonify({
        'success': True,
        'data': [p.to_dict() for p in promotions]
    })


@admin_bp.route('/promotions', methods=['POST'])
@jwt_required()
def admin_create_promotion():
    """Create a new promotion"""
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({
            'success': False,
            'error': {'code': 'INVALID_JSON', 'message': 'Request body must be valid JSON'}
        }), 400

    if not data.get('title'):
        return jsonify({
            'success': False,
            'error': {'code': 'MISSING_TITLE', 'message': 'Promotion title is required'}
        }), 400

    promotion = Promotion(
        title=data['title'],
        description=data.get('description'),
        discount_text=data.get('discount_text'),
        image_url=data.get('image_url'),
        cta_text=data.get('cta_text'),
        cta_link=data.get('cta_link'),
        display_order=data.get('display_order', 0),
        is_active=data.get('is_active', True),
        start_date=_parse_date(data.get('start_date')),
        end_date=_parse_date(data.get('end_date'))
    )

    db.session.add(promotion)
    db.session.commit()

    return jsonify({'success': True, 'data': promotion.to_dict()}), 201


@admin_bp.route('/promotions/<int:id>', methods=['PUT'])
@jwt_required()
def admin_update_promotion(id):
    """Update a promotion"""
    promotion = Promotion.query.get(id)
    if not promotion:
        return jsonify({
            'success': False,
            'error': {'code': 'PROMOTION_NOT_FOUND', 'message': 'Promotion not found'}
        }), 404

    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({
            'success': False,
            'error': {'code': 'INVALID_JSON', 'message': 'Request body must be valid JSON'}
        }), 400

    fields = ['title', 'description', 'discount_text', 'image_url',
              'cta_text', 'cta_link', 'display_order', 'is_active']
    for field in fields:
        if field in data:
            setattr(promotion, field, data[field])

    if 'start_date' in data:
        promotion.start_date = _parse_date(data.get('start_date'))
    if 'end_date' in data:
        promotion.end_date = _parse_date(data.get('end_date'))

    promotion.updated_at = datetime.utcnow()
    db.session.commit()

    return jsonify({'success': True, 'data': promotion.to_dict()})


@admin_bp.route('/promotions/<int:id>', methods=['DELETE'])
@jwt_required()
def admin_delete_promotion(id):
    """Delete a promotion"""
    promotion = Promotion.query.get(id)
    if not promotion:
        return jsonify({
            'success': False,
            'error': {'code': 'PROMOTION_NOT_FOUND', 'message': 'Promotion not found'}
        }), 404

    db.session.delete(promotion)
    db.session.commit()

    return jsonify({'success': True, 'message': 'Promotion deleted successfully'})


@admin_bp.route('/promotions/upload', methods=['POST'])
@jwt_required()
def admin_upload_promotion_image():
    """Upload an image for a promotion and return its URL.

    Used both when creating a new promotion (before it has an id) and when
    replacing the image of an existing one.
    """
    if 'image' not in request.files:
        return jsonify({
            'success': False,
            'error': {'code': 'NO_IMAGE', 'message': 'No image file provided'}
        }), 400

    try:
        result = process_uploaded_image(request.files['image'], 'promotions', 'shared')
    except ValueError as e:
        return jsonify({
            'success': False,
            'error': {'code': 'INVALID_IMAGE', 'message': str(e)}
        }), 400

    return jsonify({
        'success': True,
        'data': {'image_url': result['url']}
    })
