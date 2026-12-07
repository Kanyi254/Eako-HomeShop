# backend/app/api/admin/settings.py
from flask import request, jsonify
from flask_jwt_extended import jwt_required
from app.api.admin import admin_bp
from app.models.setting import SiteSetting
from app import db

@admin_bp.route('/settings', methods=['GET'])
@jwt_required()
def admin_get_settings():
    """Get all settings"""
    settings = SiteSetting.query.all()

    # Group by group
    grouped = {}
    for setting in settings:
        group = setting.setting_group
        if group not in grouped:
            grouped[group] = []
        grouped[group].append(setting.to_dict())

    return jsonify({
        'success': True,
        'data': grouped
    })

@admin_bp.route('/settings', methods=['PUT'])
@jwt_required()
def admin_update_settings():
    """Update multiple settings"""
    data = request.get_json()

    updated = []
    for key, value in data.items():
        setting = SiteSetting.query.filter_by(setting_key=key).first()
        if setting:
            setting.setting_value = value
            updated.append(key)
        else:
            # Create if doesn't exist
            setting = SiteSetting(
                setting_key=key,
                setting_value=value,
                setting_group='general'
            )
            db.session.add(setting)
            updated.append(key)

    db.session.commit()

    return jsonify({
        'success': True,
        'data': {
            'updated': updated
        }
    })

@admin_bp.route('/settings/<string:key>', methods=['GET'])
@jwt_required()
def admin_get_setting(key):
    """Get a specific setting"""
    setting = SiteSetting.query.filter_by(setting_key=key).first()

    if not setting:
        return jsonify({
            'success': False,
            'error': {
                'code': 'SETTING_NOT_FOUND',
                'message': 'Setting not found'
            }
        }), 404

    return jsonify({
        'success': True,
        'data': setting.to_dict()
    })
