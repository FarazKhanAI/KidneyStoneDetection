"""
Simple Flask Kidney Stone Detection API
Fast, reliable, and matches Colab accuracy
"""
from flask import Flask, render_template, request, jsonify
import os
from utils.detector import detector
from utils.helpers import allowed_file, generate_unique_filename, clean_old_files

# Initialize Flask app
app = Flask(__name__)
app.config['MAX_CONTENT_LENGTH'] = 10 * 1024 * 1024  # 10MB max

# Create necessary directories
os.makedirs('static/uploads', exist_ok=True)
os.makedirs('static/results', exist_ok=True)

@app.route('/')
def home():
    """Home page with upload form"""
    return render_template('index.html')

@app.route('/predict', methods=['POST'])
def predict():
    """
    Handle image upload and stone detection
    Returns: JSON with detection results
    """
    # Clean old files first
    clean_old_files('static/uploads')
    clean_old_files('static/results')
    
    # Check if file was uploaded
    if 'file' not in request.files:
        return jsonify({'success': False, 'error': 'No file uploaded'}), 400
    
    file = request.files['file']
    
    # Validate file
    if file.filename == '':
        return jsonify({'success': False, 'error': 'No file selected'}), 400
    
    if not allowed_file(file.filename):
        return jsonify({
            'success': False, 
            'error': 'File type not allowed. Use: PNG, JPG, JPEG, BMP, TIFF'
        }), 400
    
    try:
        # Save uploaded file with unique name
        filename = generate_unique_filename(file.filename)
        upload_path = os.path.join('static', 'uploads', filename)
        file.save(upload_path)
        
        # Run detection
        result = detector.predict(upload_path)
        
        # Return result
        return jsonify(result)
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': f'Processing error: {str(e)}'
        }), 500

@app.route('/health')
def health():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'model_loaded': detector.model_loaded,
        'model_name': detector.model_name
    })


if __name__ == '__main__':
    print("🚀 Kidney Stone Detection API Starting...")
    print("📌 Using YOLOv11m model (same as Colab)")
    print("🌐 Web interface: http://localhost:5000")
    print("⏳ Model loading in background...")
    
    # Use Waitress for production server
    from waitress import serve
    serve(app, host='0.0.0.0', port=5000, threads=4)