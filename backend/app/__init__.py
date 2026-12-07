from flask import Flask, send_from_directory
from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from dotenv import load_dotenv
import os

load_dotenv()

db = SQLAlchemy()
migrate = Migrate()
jwt = JWTManager()
cors = CORS()

def create_app(config_name=None):
    app = Flask(__name__)

    # Determine config name
    if config_name is None:
        config_name = os.getenv('FLASK_ENV', 'development')

    # Load config class based on environment
    if config_name == 'production':
        app.config.from_object('app.config.production.ProductionConfig')
    elif config_name == 'testing':
        app.config.from_object('app.config.testing.TestingConfig')
    else:
        app.config.from_object('app.config.development.DevelopmentConfig')

    # If config class didn't set these, fall back to env vars
    app.config.setdefault('SECRET_KEY', os.getenv('SECRET_KEY', 'dev-key'))
    app.config.setdefault('SQLALCHEMY_DATABASE_URI', os.getenv('DATABASE_URL'))
    app.config.setdefault('SQLALCHEMY_TRACK_MODIFICATIONS', False)
    app.config.setdefault('JWT_SECRET_KEY', os.getenv('JWT_SECRET_KEY', 'jwt-dev-key'))
    app.config.setdefault('JWT_ACCESS_TOKEN_EXPIRES', int(os.getenv('JWT_ACCESS_TOKEN_EXPIRES', 86400)))
    app.config.setdefault('UPLOAD_FOLDER', os.getenv('UPLOAD_FOLDER', './uploads'))
    app.config.setdefault('MAX_CONTENT_LENGTH', int(os.getenv('MAX_CONTENT_LENGTH', 5242880)))

    # Initialize extensions
    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)

    # CORS — restrict to the live frontend domain(s).
    # Override in production with e.g. CORS_ORIGINS="https://eakohomes.co.ke,https://www.eakohomes.co.ke"
    env_origins = os.getenv('CORS_ORIGINS', '')
    if env_origins.strip():
        allowed_origins = [origin.strip() for origin in env_origins.split(',') if origin.strip()]
    elif config_name == 'production':
        allowed_origins = [
            "https://eakohomes.co.ke",
            "https://www.eakohomes.co.ke"
        ]
    else:
        allowed_origins = [
            "http://localhost:3000",
            "http://localhost:5173"
        ]
    cors.init_app(app, origins=allowed_origins, supports_credentials=True)

    # Register blueprints
    from app.api.v1 import api_v1_bp
    from app.api.admin import admin_bp
    app.register_blueprint(api_v1_bp, url_prefix='/api/v1')
    app.register_blueprint(admin_bp, url_prefix='/api/admin')

    # Ensure upload directories exist (absolute path so static serving is reliable)
    upload_folder = os.path.abspath(app.config['UPLOAD_FOLDER'])
    app.config['UPLOAD_FOLDER'] = upload_folder
    os.makedirs(upload_folder, exist_ok=True)
    for subdir in ['products', 'projects', 'services', 'categories', 'banners', 'promotions', 'temp']:
        os.makedirs(os.path.join(upload_folder, subdir), exist_ok=True)

    # Serve uploaded files
    @app.route('/uploads/<path:filename>')
    def uploaded_files(filename):
        return send_from_directory(upload_folder, filename)

    return app
