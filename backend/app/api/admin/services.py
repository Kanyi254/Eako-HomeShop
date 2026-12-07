# backend/app/api/admin/services.py
from flask import request, jsonify
from flask_jwt_extended import jwt_required
from app.api.admin import admin_bp
from app.models.service import InteriorService, ServiceImage
from app import db
from app.utils.slug_generator import generate_unique_slug
from app.utils.image_processor import process_uploaded_image, delete_image
from datetime import datetime

@admin_bp.route('/services', methods=['GET'])
@jwt_required()
def admin_get_services():
    """Get all interior services (admin view)"""
    services = InteriorService.query.order_by(
        InteriorService.display_order.asc()
    ).all()

    return jsonify({
        'success': True,
        'data': [s.to_dict() for s in services]
    })

@admin_bp.route('/services', methods=['POST'])
@jwt_required()
def admin_create_service():
    """Create a new interior service"""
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
                'message': 'Service name is required'
            }
        }), 400

    slug = generate_unique_slug(InteriorService, data['name'])

    service = InteriorService(
        name=data['name'],
        slug=slug,
        description=data.get('description'),
        benefits=data.get('benefits'),
        process=data.get('process'),
        is_published=data.get('is_published', True),
        display_order=data.get('display_order', 0),
        meta_title=data.get('meta_title'),
        meta_description=data.get('meta_description')
    )

    db.session.add(service)
    db.session.commit()

    return jsonify({
        'success': True,
        'data': service.to_dict()
    }), 201

@admin_bp.route('/services/<int:id>', methods=['PUT'])
@jwt_required()
def admin_update_service(id):
    """Update an interior service"""
    service = InteriorService.query.get(id)
    if not service:
        return jsonify({
            'success': False,
            'error': {
                'code': 'SERVICE_NOT_FOUND',
                'message': 'Service not found'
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

    fields = ['name', 'description', 'benefits', 'process',
              'is_published', 'display_order', 'meta_title', 'meta_description']

    for field in fields:
        if field in data:
            setattr(service, field, data[field])

    if 'name' in data and data['name'] != service.name:
        service.slug = generate_unique_slug(InteriorService, data['name'], service.id)

    service.updated_at = datetime.utcnow()
    db.session.commit()

    return jsonify({
        'success': True,
        'data': service.to_dict()
    })

@admin_bp.route('/services/<int:id>', methods=['DELETE'])
@jwt_required()
def admin_delete_service(id):
    """Delete an interior service"""
    service = InteriorService.query.get(id)
    if not service:
        return jsonify({
            'success': False,
            'error': {
                'code': 'SERVICE_NOT_FOUND',
                'message': 'Service not found'
            }
        }), 404

    # Delete associated images
    for image in service.images:
        delete_image(image.image_url)

    db.session.delete(service)
    db.session.commit()

    return jsonify({
        'success': True,
        'message': 'Service deleted successfully'
    })

@admin_bp.route('/services/<int:id>/images', methods=['POST'])
@jwt_required()
def admin_upload_service_image(id):
    """Upload image for a service"""
    service = InteriorService.query.get(id)
    if not service:
        return jsonify({
            'success': False,
            'error': {
                'code': 'SERVICE_NOT_FOUND',
                'message': 'Service not found'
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

    result = process_uploaded_image(
        file,
        'services',
        service.id
    )

    image = ServiceImage(
        service_id=service.id,
        image_url=result['url'],
        alt_text=result.get('alt_text', service.name),
        display_order=ServiceImage.query.filter_by(service_id=service.id).count()
    )

    db.session.add(image)
    db.session.commit()

    return jsonify({
        'success': True,
        'data': image.to_dict()
    })

@admin_bp.route('/services/images/<int:image_id>', methods=['DELETE'])
@jwt_required()
def admin_delete_service_image(image_id):
    """Delete a service image"""
    image = ServiceImage.query.get(image_id)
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
