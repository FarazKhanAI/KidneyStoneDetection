"""
Simple Flask Kidney Stone Detection API
Fast, reliable, and matches Colab accuracy
"""
from flask import Flask, redirect, render_template, request, jsonify, url_for
import os
from utils.detector import detector
from utils.helpers import allowed_file, generate_unique_filename, clean_old_files
from utils.batch_processor import batch_processor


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


@app.route('/single')
def single_page():
    """Render single image detection page"""
    return render_template('single.html')

@app.route('/batch')
def batch_page():
    """Render batch processing page"""
    return render_template('batch.html')

@app.route('/batch/process', methods=['POST'])
def batch_process():
    """
    Process multiple images from uploaded files
    """
    try:
        # Check if files were uploaded
        if 'files' not in request.files:
            return jsonify({
                "success": False,
                "error": "No files uploaded"
            }), 400
        
        files = request.files.getlist('files')
        
        if not files or files[0].filename == '':
            return jsonify({
                "success": False,
                "error": "No files selected"
            }), 400
        
        # Save files temporarily
        temp_files = []
        for file in files:
            if allowed_file(file.filename):
                # Save file temporarily
                filename = generate_unique_filename(file.filename)
                upload_path = os.path.join('static', 'uploads', filename)
                file.save(upload_path)
                temp_files.append(upload_path)
        
        if not temp_files:
            return jsonify({
                "success": False,
                "error": "No valid image files"
            }), 400
        
        # Process all images
        result = batch_processor.process_images(temp_files)
        
        # Clean up temp files
        for temp_file in temp_files:
            try:
                os.remove(temp_file)
            except:
                pass
        
        return jsonify(result)
        
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500


@app.route('/about')
def about():
    """About page"""
    return render_template('about.html')

@app.route('/help')
def help():
    """Help / How to use page"""
    return render_template('help.html')
 


if __name__ == '__main__':
    print("🚀 Kidney Stone Detection API Starting...")
    print("📌 Using YOLOv11m model (same as Colab)")
    print("🌐 Web interface: http://localhost:5000")
    print("⏳ Model loading in background...")
    
    # Use Waitress for production server
    from waitress import serve
    serve(app, host='0.0.0.0', port=5000, threads=4)