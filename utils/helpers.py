"""
Simple file handling utilities
"""
import os
import uuid
from datetime import datetime, timedelta

ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'bmp', 'tiff'}

def allowed_file(filename):
    """Check if file has allowed extension"""
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def generate_unique_filename(filename):
    """Generate unique filename to prevent conflicts"""
    ext = filename.rsplit('.', 1)[1].lower() if '.' in filename else 'jpg'
    unique_id = str(uuid.uuid4())[:8]
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    return f"{timestamp}_{unique_id}.{ext}"

def clean_old_files(directory, max_age_minutes=30):
    """Clean files older than X minutes"""
    try:
        if not os.path.exists(directory):
            return
            
        now = datetime.now()
        for filename in os.listdir(directory):
            filepath = os.path.join(directory, filename)
            if os.path.isfile(filepath):
                # Get file age
                file_time = datetime.fromtimestamp(os.path.getmtime(filepath))
                age = (now - file_time).total_seconds() / 60  # minutes
                
                if age > max_age_minutes:
                    try:
                        os.remove(filepath)
                    except:
                        pass
    except:
        pass  # Silent fail for cleanup