# 🩺 Kidney Stone Detection Web Application

<div align="center">
  
![Flask](https://img.shields.io/badge/Flask-3.0.0-blue)
![YOLOv11](https://img.shields.io/badge/YOLOv11m-8.4.13-red)
![Python](https://img.shields.io/badge/Python-3.10+-green)
![License](https://img.shields.io/badge/License-MIT-yellow)

**Real-time kidney stone detection using YOLOv11m deep learning model**

[Features](#-features) • [Quick Start](#-quick-start) • [Usage](#-usage) • [API](#-api) • [Project Structure](#-project-structure)

</div>

## 📋 Overview

A professional Flask web application for detecting kidney stones in medical ultrasound/CT scan images using a trained YOLOv11m model. The application provides an intuitive web interface for medical professionals and researchers to upload images and get instant detection results.

<div align="center">
  <img src="https://img.shields.io/badge/Accuracy-83.5%25_mAP50-brightgreen" alt="Accuracy">
  <img src="https://img.shields.io/badge/Inference_Time-1_2s-yellow" alt="Inference Time">
  <img src="https://img.shields.io/badge/CPU_Only-✓-success" alt="CPU Only">
</div>

## ✨ Features

- **🖼️ Simple Interface**: Clean, modern web interface with drag & drop
- **⚡ Real-time Detection**: YOLOv11m model inference on CPU (1-2 seconds per image)
- **🎯 Accurate Results**: Same accuracy as Google Colab (83.5% mAP50)
- **📊 Visual Results**: Bounding boxes around detected stones with confidence scores
- **🧹 Automatic Cleanup**: Temporary files deleted after 30 minutes
- **🚀 Production Ready**: Multi-threaded server with background model loading
- **📱 Responsive Design**: Works on desktop and mobile devices

## 🚀 Quick Start

### Prerequisites
- Windows/Linux/Mac
- Python 3.10+
- 4GB RAM minimum
- Modern web browser

### Installation (3 Steps)

1. **Clone/Create Project**
```bash
# Create project directory
mkdir KidneyStoneDetection
cd KidneyStoneDetection
```

2. **Setup Environment**
```bash
# Create virtual environment
conda create -n kidney_stone python=3.10.14 -y
conda activate kidney_stone

# Install dependencies
pip install Flask==3.0.0 waitress==3.0.1
pip install ultralytics==8.4.13 torch==2.9.0 torchvision==0.24.0
pip install onnxruntime==1.23.2 opencv-python==4.9.0.80 Pillow==10.1.0 numpy==1.26.4
```

3. **Add Your Model**
```bash
# Copy your trained model to models folder
mkdir models
# Copy your best.onnx file to models/best.onnx
```

### Run the Application
```bash
python app.py
```
Open your browser and go to: **http://localhost:5000**

## 📁 Project Structure

```
KidneyStoneDetection/
├── 📄 app.py                 # Main Flask application
├── 📄 requirements.txt       # Python dependencies
├── 📁 models/
│   └── best.onnx           # Your trained YOLOv11m model
├── 📁 static/
│   ├── uploads/            # Temporary upload storage
│   └── results/            # Processed result images
├── 📁 templates/
│   └── index.html          # Web interface
└── 📁 utils/
    ├── detector.py         # YOLOv11m detection logic
    └── helpers.py          # File handling utilities
```

## 🖥️ Usage

### 1. Upload Image
- Drag & drop any medical image (ultrasound/CT scan)
- Supported formats: JPG, PNG, JPEG, BMP, TIFF
- Maximum file size: 10MB

### 2. Run Detection
- Click "Detect Kidney Stones" button
- Wait 1-2 seconds for processing
- Real-time progress indicator

### 3. View Results
- **Original vs Processed images** (side-by-side comparison)
- **Stone count** and **confidence scores**
- **Bounding boxes** around detected stones
- **Download** processed image

![Interface Demo](https://via.placeholder.com/800x400/667eea/ffffff?text=Kidney+Stone+Detection+Interface)

## 🔧 API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/` | GET | Main web interface |
| `/predict` | POST | Upload image for detection |
| `/health` | GET | Server health check |

### Example API Response
```json
{
  "success": true,
  "detections": [
    {
      "bbox": [120, 85, 145, 110],
      "confidence": 0.823,
      "class_name": "kidney_stone"
    }
  ],
  "stone_count": 1,
  "inference_time": 1.2,
  "result_url": "/static/results/result_1234567890.jpg"
}
```

## ⚙️ Technical Details

### Model Specifications
- **Architecture**: YOLOv11m (Medium variant)
- **Input Size**: 640×640 pixels
- **Classes**: Kidney stone detection only
- **Performance**: 83.5% mAP50, 84.5% precision, 82.7% recall
- **Format**: ONNX (optimized for CPU inference)

### Performance Metrics
| Metric | Value |
|--------|-------|
| Model Load Time | 2-3 seconds (background thread) |
| Inference Time | 1-2 seconds per image |
| Memory Usage | ~500MB RAM |
| Concurrent Users | 1-2 simultaneous (CPU) |

### System Requirements
| Component | Minimum | Recommended |
|-----------|---------|-------------|
| RAM | 4GB | 8GB |
| CPU | 4 cores | 8 cores |
| Storage | 1GB free | 2GB free |
| Browser | Chrome 90+ | Chrome 100+ |

## 🛠️ Development

### Running in Development Mode
```bash
# For debugging
python app.py
# Access at: http://localhost:5000
```

### Running in Production Mode
```bash
# Using Waitress production server
python app.py
# Server runs on 4 threads automatically
```

### Testing
```bash
# Test model loading
python -c "from utils.detector import detector; print('Model loaded:', detector.model_loaded)"

# Test API endpoint
curl http://localhost:5000/health
```

## 📝 Notes & Disclaimer

### ⚠️ Important Notice
This application is designed for **research and educational purposes only**. It should **NOT** be used for:
- Medical diagnosis
- Clinical decision making
- Treatment planning

**Always consult with qualified medical professionals** for proper diagnosis and treatment.

### Model Limitations
- Trained on specific dataset - may not generalize to all image types
- Requires clear ultrasound/CT scan images
- Works best with images containing visible kidney structures
- May produce false positives/negatives

### Future Enhancements
- [ ] DICOM image format support
- [ ] Batch processing for multiple images
- [ ] User authentication system
- [ ] Result history database
- [ ] Docker containerization

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/improvement`)
3. Commit changes (`git commit -am 'Add new feature'`)
4. Push to branch (`git push origin feature/improvement`)
5. Create Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 📞 Support

For issues and questions:
1. Check the [Troubleshooting](#-troubleshooting) section
2. Open a GitHub Issue
3. Contact the development team

---

<div align="center">

**Made with ❤️ for Medical Research**

[Report Bug](https://github.com/yourusername/kidney-stone-detection/issues) • [Request Feature](https://github.com/yourusername/kidney-stone-detection/issues) • [⭐ Star this Project](https://github.com/yourusername/kidney-stone-detection)

</div>

## 🐛 Troubleshooting

### Common Issues

| Issue | Solution |
|-------|----------|
| "Model not loaded" error | Wait 5 seconds for background loading, check `models/best.onnx` exists |
| "Invalid file type" error | Use only JPG, PNG, JPEG, BMP, TIFF formats |
| "Image too large" error | Resize image to under 10MB |
| Slow inference | Close other applications to free CPU resources |
| No detections | Try adjusting confidence threshold in `detector.py` |

### Debug Commands
```bash
# Check Python version
python --version

# Check package versions
python -c "import ultralytics; print('Ultralytics:', ultralytics.__version__)"

# Test model directly
python -c "from ultralytics import YOLO; model = YOLO('models/best.onnx'); print('Model loaded')"
```

### Performance Tips
1. **For faster inference**: Close background applications
2. **For better accuracy**: Use clear, high-contrast images
3. **For batch processing**: Process images one at a time
4. **For development**: Use Chrome/Firefox developer tools

---

**🎯 Remember**: This tool assists research but doesn't replace medical professionals. Always verify results with expert analysis.