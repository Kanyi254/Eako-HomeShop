# backend/app/api/admin/projects.py
from flask import request, jsonify
from flask_jwt_extended import jwt_required
from app.api.admin import admin_bp
from app.models.project import Project, ProjectImage
from app import db
from app.utils.slug_generator import generate_unique_slug
from app.utils.image_processor import process_uploaded_image, delete_image
from datetime import datetime

@admin_bp.route('/projects', methods=['GET'])
@jwt_required()
def admin_get_projects():
    """Get all projects (admin view)"""
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)
    search = request.args.get('search', '')
    category = request.args.get('category', '')

    query = Project.query

    if search:
        query = query.filter(
            Project.name.ilike(f'%{search}%') |
            Project.description.ilike(f'%{search}%')
        )

    if category:
        query = query.filter_by(category=category)

    query = query.order_by(Project.created_at.desc())

    pagination = query.paginate(page=page, per_page=per_page, error_out=False)

    return jsonify({
        'success': True,
        'data': {
            'projects': [p.to_dict() for p in pagination.items],
            'pagination': {
                'current_page': pagination.page,
                'per_page': pagination.per_page,
                'total': pagination.total,
                'pages': pagination.pages
            }
        }
    })

@admin_bp.route('/projects', methods=['POST'])
@jwt_required()
def admin_create_project():
    """Create a new project"""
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
                'message': 'Project name is required'
            }
        }), 400

    slug = generate_unique_slug(Project, data['name'])

    project = Project(
        name=data['name'],
        slug=slug,
        category=data.get('category'),
        location=data.get('location'),
        description=data.get('description'),
        completion_date=datetime.strptime(data['completion_date'], '%Y-%m-%d') if data.get('completion_date') else None,
        is_featured=data.get('is_featured', False),
        is_published=data.get('is_published', True),
        meta_title=data.get('meta_title'),
        meta_description=data.get('meta_description')
    )

    db.session.add(project)
    db.session.commit()

    return jsonify({
        'success': True,
        'data': project.to_dict()
    }), 201

@admin_bp.route('/projects/<int:id>', methods=['PUT'])
@jwt_required()
def admin_update_project(id):
    """Update a project"""
    project = Project.query.get(id)
    if not project:
        return jsonify({
            'success': False,
            'error': {
                'code': 'PROJECT_NOT_FOUND',
                'message': 'Project not found'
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

    fields = ['name', 'category', 'location', 'description',
              'is_featured', 'is_published', 'meta_title', 'meta_description']

    for field in fields:
        if field in data:
            setattr(project, field, data[field])

    if 'completion_date' in data and data['completion_date']:
        project.completion_date = datetime.strptime(data['completion_date'], '%Y-%m-%d')

    if 'name' in data and data['name'] != project.name:
        project.slug = generate_unique_slug(Project, data['name'], project.id)

    project.updated_at = datetime.utcnow()
    db.session.commit()

    return jsonify({
        'success': True,
        'data': project.to_dict()
    })

@admin_bp.route('/projects/<int:id>', methods=['DELETE'])
@jwt_required()
def admin_delete_project(id):
    """Delete a project"""
    project = Project.query.get(id)
    if not project:
        return jsonify({
            'success': False,
            'error': {
                'code': 'PROJECT_NOT_FOUND',
                'message': 'Project not found'
            }
        }), 404

    # Delete associated images
    for image in project.images:
        delete_image(image.image_url)

    db.session.delete(project)
    db.session.commit()

    return jsonify({
        'success': True,
        'message': 'Project deleted successfully'
    })

@admin_bp.route('/projects/<int:id>/images', methods=['POST'])
@jwt_required()
def admin_upload_project_image(id):
    """Upload image for a project"""
    project = Project.query.get(id)
    if not project:
        return jsonify({
            'success': False,
            'error': {
                'code': 'PROJECT_NOT_FOUND',
                'message': 'Project not found'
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

    # Process and save image
    result = process_uploaded_image(
        file,
        'projects',
        project.id
    )

    image = ProjectImage(
        project_id=project.id,
        image_url=result['url'],
        alt_text=result.get('alt_text', project.name),
        display_order=ProjectImage.query.filter_by(project_id=project.id).count()
    )

    db.session.add(image)
    db.session.commit()

    return jsonify({
        'success': True,
        'data': image.to_dict()
    })

@admin_bp.route('/projects/images/<int:image_id>', methods=['DELETE'])
@jwt_required()
def admin_delete_project_image(image_id):
    """Delete a project image"""
    image = ProjectImage.query.get(image_id)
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
