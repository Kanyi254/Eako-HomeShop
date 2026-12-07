from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity

admin_bp = Blueprint('admin', __name__)

# Import auth first (it has its own login endpoint without JWT)
from app.api.admin import auth

# All other admin routes require authentication
@admin_bp.before_request
def protect_admin_routes():
    """Protect all admin routes except login"""
    # Skip JWT check for login endpoint
    if request.endpoint == 'admin.admin_login':
        return
    
    # Check JWT for all other admin routes
    try:
        jwt_required()(lambda: None)()
    except Exception as e:
        return jsonify({
            'success': False,
            'error': {
                'code': 'UNAUTHORIZED',
                'message': 'Missing or invalid authorization token'
            }
        }), 401

# Import other admin routes (wrap in try/except for missing files)
try:
    from app.api.admin import products
except ImportError:
    pass

try:
    from app.api.admin import categories
except ImportError:
    pass

try:
    from app.api.admin import projects
except ImportError:
    pass

try:
    from app.api.admin import services
except ImportError:
    pass

try:
    from app.api.admin import homepage
except ImportError:
    pass

try:
    from app.api.admin import promotions
except ImportError:
    pass

try:
    from app.api.admin import settings
except ImportError:
    pass