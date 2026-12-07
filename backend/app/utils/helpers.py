from datetime import datetime, timedelta
import json

def format_price(amount):
    """
    Format a price in Kenyan Shillings
    
    Args:
        amount: Price amount
    
    Returns:
        str: Formatted price
    """
    if amount is None:
        return None
    
    return f"KES {amount:,.2f}"

def format_date(date, format='%B %d, %Y'):
    """
    Format a date
    
    Args:
        date: Date object
        format: Date format string
    
    Returns:
        str: Formatted date
    """
    if not date:
        return None
    
    if isinstance(date, str):
        date = datetime.fromisoformat(date)
    
    return date.strftime(format)

def parse_json_field(data, field_name, default=None):
    """
    Safely parse a JSON field
    
    Args:
        data: Data dictionary
        field_name: Field name
        default: Default value if field doesn't exist
    
    Returns:
        Parsed JSON or default
    """
    value = data.get(field_name, default)
    
    if isinstance(value, str):
        try:
            return json.loads(value)
        except json.JSONDecodeError:
            return default
    
    return value

def safe_get(data, keys, default=None):
    """
    Safely get a nested value from a dictionary
    
    Args:
        data: Dictionary
        keys: List of keys to traverse
        default: Default value if not found
    
    Returns:
        Value or default
    """
    try:
        for key in keys:
            data = data[key]
        return data
    except (KeyError, TypeError):
        return default

def generate_meta_description(text, max_length=155):
    """
    Generate a meta description from text
    
    Args:
        text: Text to generate from
        max_length: Maximum length
    
    Returns:
        str: Meta description
    """
    if not text:
        return None
    
    # Remove extra whitespace
    cleaned = ' '.join(text.split())
    
    if len(cleaned) <= max_length:
        return cleaned
    
    # Truncate at last space before max_length
    truncated = cleaned[:max_length]
    last_space = truncated.rfind(' ')
    
    if last_space > 0:
        return truncated[:last_space] + '...'
    
    return truncated + '...'

def get_availability_label(availability):
    """
    Get a human-readable availability label
    
    Args:
        availability: Availability enum value
    
    Returns:
        str: Human-readable label
    """
    labels = {
        'in_stock': 'In Stock',
        'pre_order': 'Pre-order',
        'out_of_stock': 'Out of Stock'
    }
    
    return labels.get(availability, 'Unknown')

def get_whatsapp_message(entity_type, data):
    """
    Generate a WhatsApp message based on context
    
    Args:
        entity_type: Type of entity (product, service, project)
        data: Entity data
    
    Returns:
        str: WhatsApp message
    """
    if entity_type == 'product':
        name = data.get('name', 'product')
        sku = data.get('sku', '')
        return f"Hello Speranka Designs, I'm interested in the {name}{' (' + sku + ')' if sku else ''}. Please provide more information."
    
    elif entity_type == 'service':
        name = data.get('name', 'service')
        return f"Hello Speranka Designs, I'm interested in your {name} services. I'd like to know more."
    
    elif entity_type == 'project':
        name = data.get('name', 'project')
        return f"Hello Speranka Designs, I'd like to inquire about your project: {name}."
    
    else:
        return "Hello Speranka Designs, I'd like to enquire about your products and services."