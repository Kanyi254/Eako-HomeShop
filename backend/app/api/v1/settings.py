# backend/app/api/v1/settings.py
from flask import jsonify
from app.api.v1 import api_v1_bp
from app.models.setting import SiteSetting

@api_v1_bp.route('/settings', methods=['GET'])
def get_public_settings():
    """Get public site settings (flat key -> value map) for the storefront"""
    settings = SiteSetting.query.all()
    data = {s.setting_key: s.setting_value for s in settings}
    return jsonify({
        'success': True,
        'data': data
    })
