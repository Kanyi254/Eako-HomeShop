from flask import request, jsonify
from app.api.v1 import api_v1_bp
from app.models.service import InteriorService

@api_v1_bp.route('/services', methods=['GET'])
def get_services():
    """Get all interior services"""
    services = InteriorService.query.filter_by(is_published=True).order_by(InteriorService.display_order).all()
    
    return jsonify({
        'success': True,
        'data': [s.to_dict() for s in services]
    })

@api_v1_bp.route('/services/<slug>', methods=['GET'])
def get_service(slug):
    """Get a single service by slug"""
    service = InteriorService.query.filter_by(slug=slug, is_published=True).first()
    
    if not service:
        return jsonify({
            'success': False,
            'error': {
                'code': 'SERVICE_NOT_FOUND',
                'message': 'Service not found'
            }
        }), 404
    
    return jsonify({
        'success': True,
        'data': service.to_dict()
    })