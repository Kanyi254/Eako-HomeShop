from flask import request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from app.api.admin import admin_bp
from app.models.user import User
from app import db
from datetime import datetime

@admin_bp.route('/auth/login', methods=['POST'])
def admin_login():
    """Admin login - No JWT required for this endpoint"""
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')
    
    if not username or not password:
        return jsonify({
            'success': False,
            'error': {
                'code': 'MISSING_CREDENTIALS',
                'message': 'Username and password required'
            }
        }), 400
    
    user = User.query.filter_by(username=username).first()
    
    if not user or not user.check_password(password):
        return jsonify({
            'success': False,
            'error': {
                'code': 'INVALID_CREDENTIALS',
                'message': 'Invalid username or password'
            }
        }), 401
    
    if not user.is_active:
        return jsonify({
            'success': False,
            'error': {
                'code': 'ACCOUNT_DISABLED',
                'message': 'Account is disabled'
            }
        }), 403
    
    # Update last login
    user.last_login = datetime.utcnow()
    db.session.commit()
    
    # Generate JWT (identity MUST be a string for flask_jwt_extended 4.x)
    access_token = create_access_token(identity=str(user.id))
    
    return jsonify({
        'success': True,
        'data': {
            'token': access_token,
            'user': user.to_dict()
        }
    })

@admin_bp.route('/auth/me', methods=['GET'])
@jwt_required()
def admin_me():
    """Get current admin user"""
    user_id = get_jwt_identity()
    # identity is stored as a string
    user = User.query.get(int(user_id)) if user_id is not None else None
    
    if not user:
        return jsonify({
            'success': False,
            'error': {
                'code': 'USER_NOT_FOUND',
                'message': 'User not found'
            }
        }), 404
    
    return jsonify({
        'success': True,
        'data': user.to_dict()
    })

@admin_bp.route('/auth/logout', methods=['POST'])
@jwt_required()
def admin_logout():
    """Logout - client just discards token"""
    return jsonify({
        'success': True,
        'message': 'Logged out successfully'
    })