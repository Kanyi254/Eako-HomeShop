from flask import Blueprint

api_v1_bp = Blueprint('api_v1', __name__)

# Import routes (wrap in try/except for missing files)
try:
    from app.api.v1 import products
except ImportError:
    pass

try:
    from app.api.v1 import categories
except ImportError:
    pass

try:
    from app.api.v1 import projects
except ImportError:
    pass

try:
    from app.api.v1 import services
except ImportError:
    pass

try:
    from app.api.v1 import homepage
except ImportError:
    pass

try:
    from app.api.v1 import promotions
except ImportError:
    pass

try:
    from app.api.v1 import analytics
except ImportError:
    pass

try:
    from app.api.v1 import settings
except ImportError:
    pass

try:
    from app.api.v1 import auth
except ImportError:
    pass
