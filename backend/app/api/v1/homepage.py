from flask import jsonify
from app.api.v1 import api_v1_bp
from app.models.banner import Banner

@api_v1_bp.route('/homepage/hero', methods=['GET'])
def get_hero():
    """Get hero slides"""
    banners = Banner.query.filter_by(is_active=True).order_by(Banner.display_order).all()
    return jsonify({
        'success': True,
        'data': [b.to_dict() for b in banners]
    })