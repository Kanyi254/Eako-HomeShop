import re
from email_validator import validate_email, EmailNotValidError

def validate_email_address(email):
    """
    Validate an email address
    
    Args:
        email: Email address to validate
    
    Returns:
        tuple: (is_valid, normalized_email, error_message)
    """
    try:
        validation = validate_email(email)
        return True, validation.normalized, None
    except EmailNotValidError as e:
        return False, None, str(e)

def validate_phone_number(phone):
    """
    Validate a phone number (Kenyan format)
    
    Args:
        phone: Phone number to validate
    
    Returns:
        tuple: (is_valid, normalized_phone, error_message)
    """
    # Remove any whitespace or special characters
    cleaned = re.sub(r'[\s\-\(\)]', '', phone)
    
    # Check if it's a valid Kenyan phone number
    # Format: 254XXXXXXXXX or 0XXXXXXXXX
    pattern = r'^(?:254|0)[17]\d{8}$'
    
    if re.match(pattern, cleaned):
        # Normalize to 254 format
        if cleaned.startswith('0'):
            normalized = '254' + cleaned[1:]
        else:
            normalized = cleaned
        return True, normalized, None
    
    return False, None, "Invalid phone number format"

def validate_password(password):
    """
    Validate password strength
    
    Args:
        password: Password to validate
    
    Returns:
        tuple: (is_valid, error_message)
    """
    if len(password) < 8:
        return False, "Password must be at least 8 characters long"
    
    if not re.search(r'[A-Z]', password):
        return False, "Password must contain at least one uppercase letter"
    
    if not re.search(r'[a-z]', password):
        return False, "Password must contain at least one lowercase letter"
    
    if not re.search(r'[0-9]', password):
        return False, "Password must contain at least one number"
    
    return True, None

def sanitize_input(text):
    """
    Sanitize input to prevent XSS attacks
    
    Args:
        text: Input text to sanitize
    
    Returns:
        str: Sanitized text
    """
    if not text:
        return text
    
    # Remove HTML tags
    text = re.sub(r'<[^>]+>', '', text)
    
    # Escape special characters
    text = text.replace('&', '&amp;')
    text = text.replace('<', '&lt;')
    text = text.replace('>', '&gt;')
    text = text.replace('"', '&quot;')
    text = text.replace("'", '&#x27;')
    
    return text

def truncate_text(text, max_length=200, suffix='...'):
    """
    Truncate text to a maximum length
    
    Args:
        text: Text to truncate
        max_length: Maximum length
        suffix: Suffix to add when truncated
    
    Returns:
        str: Truncated text
    """
    if not text:
        return text
    
    if len(text) <= max_length:
        return text
    
    return text[:max_length].rsplit(' ', 1)[0] + suffix