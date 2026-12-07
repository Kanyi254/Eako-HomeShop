import os
import uuid
from PIL import Image
from werkzeug.utils import secure_filename
from flask import current_app

ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp', 'avif'}
MAX_FILE_SIZE = 5 * 1024 * 1024  # 5MB

def allowed_file(filename):
    """Check if file extension is allowed"""
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def process_uploaded_image(file, entity_type, entity_id, is_primary=False):
    """
    Process and save an uploaded image
    
    Args:
        file: The uploaded file object
        entity_type: Type of entity (products, projects, services)
        entity_id: ID of the entity
        is_primary: Whether this is the primary image
    
    Returns:
        dict: Information about the saved image
    """
    if not file or not allowed_file(file.filename):
        raise ValueError("Invalid file type")
    
    # MAX_CONTENT_LENGTH on the app already rejects oversized uploads at request
    # time; guard here too (content_length may be None on some clients).
    content_length = getattr(file, 'content_length', None)
    if content_length and content_length > MAX_FILE_SIZE:
        raise ValueError("File too large")
    
    # Secure filename and generate unique name
    original_filename = secure_filename(file.filename)
    extension = original_filename.rsplit('.', 1)[1].lower()
    filename = f"{uuid.uuid4()}.{extension}"
    
    # Create directory path
    upload_folder = current_app.config['UPLOAD_FOLDER']
    entity_folder = os.path.join(upload_folder, entity_type, str(entity_id))
    os.makedirs(entity_folder, exist_ok=True)
    
    # Full path for the image
    filepath = os.path.join(entity_folder, filename)
    
    # Save the file
    file.save(filepath)
    
    # Generate URL (relative to uploads folder)
    url = f"/uploads/{entity_type}/{entity_id}/{filename}"
    
    return {
        'url': url,
        'filename': filename,
        'path': filepath,
        'is_primary': is_primary,
        'alt_text': None
    }

def delete_image(image_url):
    """
    Delete an image from the filesystem
    
    Args:
        image_url: URL of the image to delete
    """
    if not image_url:
        return
    
    # Convert URL to path
    upload_folder = current_app.config['UPLOAD_FOLDER']
    relative_path = image_url.replace('/uploads/', '')
    filepath = os.path.join(upload_folder, relative_path)
    
    # Delete the file if it exists
    if os.path.exists(filepath):
        os.remove(filepath)
        
        # Try to remove empty directories
        dirpath = os.path.dirname(filepath)
        try:
            if not os.listdir(dirpath):
                os.rmdir(dirpath)
        except OSError:
            pass

def optimize_image(filepath, max_width=1200, max_height=1200, quality=85):
    """
    Optimize an image by resizing and compressing
    
    Args:
        filepath: Path to the image
        max_width: Maximum width
        max_height: Maximum height
        quality: JPEG quality (1-100)
    """
    try:
        img = Image.open(filepath)
        
        # Resize if larger than max dimensions
        if img.width > max_width or img.height > max_height:
            img.thumbnail((max_width, max_height), Image.Resampling.LANCZOS)
        
        # Optimize and save
        img.save(filepath, optimize=True, quality=quality)
        
    except Exception as e:
        print(f"Error optimizing image: {e}")