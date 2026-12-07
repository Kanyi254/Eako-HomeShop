import re
import unicodedata
from app import db

def slugify(text):
    """
    Convert text to a URL-friendly slug
    """
    # Normalize unicode characters
    text = unicodedata.normalize('NFKD', text).encode('ascii', 'ignore').decode('ascii')
    
    # Convert to lowercase
    text = text.lower()
    
    # Remove special characters
    text = re.sub(r'[^a-z0-9\s-]', '', text)
    
    # Replace spaces with hyphens
    text = re.sub(r'[\s-]+', '-', text)
    
    # Remove leading/trailing hyphens
    text = text.strip('-')
    
    return text

def generate_unique_slug(model_class, name, exclude_id=None):
    """
    Generate a unique slug for a model
    
    Args:
        model_class: The SQLAlchemy model class
        name: The name to slugify
        exclude_id: Optional ID to exclude from duplicate check
    
    Returns:
        str: Unique slug
    """
    base_slug = slugify(name)
    slug = base_slug
    counter = 1
    
    # Check if slug exists
    query = model_class.query.filter_by(slug=slug)
    if exclude_id:
        query = query.filter(model_class.id != exclude_id)
    
    while query.first() is not None:
        slug = f"{base_slug}-{counter}"
        counter += 1
        query = model_class.query.filter_by(slug=slug)
        if exclude_id:
            query = query.filter(model_class.id != exclude_id)
    
    return slug