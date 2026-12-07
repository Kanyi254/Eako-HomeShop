from flask import request, jsonify
from app.api.v1 import api_v1_bp
from app.models.project import Project

@api_v1_bp.route('/projects', methods=['GET'])
def get_projects():
    """Get projects with filters"""
    featured = request.args.get('featured', '').lower() == 'true'
    category = request.args.get('category')
    
    query = Project.query.filter_by(is_published=True)
    
    if featured:
        query = query.filter_by(is_featured=True)
    
    if category:
        query = query.filter_by(category=category)
    
    projects = query.order_by(Project.created_at.desc()).all()
    
    return jsonify({
        'success': True,
        'data': [p.to_dict() for p in projects]
    })

@api_v1_bp.route('/projects/<slug>', methods=['GET'])
def get_project(slug):
    """Get a single project by slug"""
    project = Project.query.filter_by(slug=slug, is_published=True).first()
    
    if not project:
        return jsonify({
            'success': False,
            'error': {
                'code': 'PROJECT_NOT_FOUND',
                'message': 'Project not found'
            }
        }), 404
    
    return jsonify({
        'success': True,
        'data': project.to_dict()
    })