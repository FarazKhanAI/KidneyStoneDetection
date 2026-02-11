# 🩺 Kidney Stone Detection Web Application

<div align="center">
  
![Flask](https://img.shields.io/badge/Flask-3.0.0-blue)
![YOLOv11](https://img.shields.io/badge/YOLOv11m-8.4.13-red)
![Python](https://img.shields.io/badge/Python-3.10+-green)
![License](https://img.shields.io/badge/License-MIT-yellow)

**Real‑time kidney stone detection using YOLOv11m – now with modern responsive UI and dark mode**

[Features](#-features) • [Quick Start](#-quick-start) • [Usage](#-usage) • [API](#-api) • [Project Structure](#-project-structure)

</div>

---

## 📋 Overview

A professional Flask web application for detecting kidney stones in medical ultrasound/CT scan images using a trained YOLOv11m model (ONNX, CPU‑optimized).  
The application features a **completely redesigned frontend** with:

- 🌗 **Dark / Light theme toggle** (persistent user preference)
- 🏠 **Home page** with two clear entry points
- 🖼️ **Single image detection** – upload, preview, detect, summary, download
- 📁 **Batch processing** – select a folder (max 15 images), process with progress, view results, download all as ZIP

All backend inference remains **identical to the Colab‑trained model** – no accuracy trade‑offs.

---

## ✨ Features

| Feature | Description |
|--------|-------------|
| **Modern Responsive UI** | Clean, medical‑inspired design. Works flawlessly on desktop, tablet, and mobile. |
| **Dark / Light Mode** | Toggle theme with one click – your choice is saved. |
| **Single Image Detection** | Drag & drop or click to upload. View original and result side‑by‑side. Download processed image. Detailed summary card. |
| **Batch Processing** | Select a folder (up to 15 images). Real‑time progress indicator. Grid of all results. One‑click ZIP download. |
| **High Accuracy** | Uses the same YOLOv11m ONNX model as Google Colab – **83.5% mAP50**. |
| **CPU Optimized** | Runs on any machine without GPU – 1‑2 seconds per image. |
| **Automatic Cleanup** | Temporary uploads and results deleted after 30 minutes. |
| **Production Ready** | Multi‑threaded Waitress server, background model loading. |

---

## 🚀 Quick Start

### Prerequisites
- Windows / Linux / macOS
- Python 3.10 or higher
- 4GB RAM (minimum)
- Modern web browser (Chrome, Firefox, Edge, Safari)

### Installation (3 Steps)

1. **Clone / Create Project**
```bash
mkdir KidneyStoneDetection
cd KidneyStoneDetection
```

2. **Setup Environment & Install Dependencies**
```bash
conda create -n kidney_stone python=3.10.14 -y
conda activate kidney_stone

pip install Flask==3.0.0 waitress==3.0.1
pip install ultralytics==8.4.13 torch==2.9.0 torchvision==0.24.0
pip install onnxruntime==1.23.2 opencv-python==4.9.0.80 Pillow==10.1.0 numpy==1.26.4
```

3. **Add Your Trained Model**
```bash
mkdir models
# Copy your best.onnx file to models/best.onnx
```

### Run the Application
```bash
python app.py
```
Open your browser and go to: **http://localhost:5000**

---

## 📁 Project Structure (Updated)

```
KidneyStoneDetection/
├── 📄 app.py                      # Main Flask application
├── 📄 requirements.txt            # Python dependencies
├── 📁 models/
│   └── best.onnx                # YOLOv11m ONNX model
├── 📁 static/
│   ├── 📁 css/
│   │   └── style.css           # Global styles, dark/light variables
│   ├── 📁 js/
│   │   ├── theme.js            # Dark/light mode toggle
│   │   ├── single.js           # Single image page logic
│   │   └── batch.js            # Batch processing page logic
│   ├── 📁 uploads/              # Temporary uploaded files
│   └── 📁 results/              # Processed result images
├── 📁 templates/
│   ├── base.html               # Base template (header, theme toggle)
│   ├── index.html              # Home page with two cards
│   ├── single.html             # Single image detection page
│   └── batch.html              # Batch processing page
└── 📁 utils/
    ├── detector.py             # YOLOv11m detection logic
    ├── batch_processor.py      # Batch processing (unchanged)
    └── helpers.py              # File utilities
```

---

## 🖥️ Usage

### 🖼️ Single Image Detection
1. On the **home page**, click **“Single Image Detection”**.
2. **Drag & drop** an image or click to browse.
3. The upload area disappears – **original image** appears, **Detect** button enables, **Upload New Image** button appears (top‑left).
4. Click **“Detect Stones”**.
   - A loader appears in the result column.
   - After ~1‑2 seconds, the **result image** with bounding boxes appears.
   - A **Download** button appears below the result.
   - A **summary card** shows stone count, inference time, and average confidence.
   - The **Detect button disappears** (prevents double processing).
5. To analyse another image, click **“Upload New Image”** – the page resets to the upload state.

### 📁 Batch Processing
1. On the **home page**, click **“Batch Processing”**.
2. Click **“Select a folder”** and choose a folder containing kidney stone images.
   - Only images (JPG, PNG, BMP, TIFF) are accepted.
   - Maximum **15 images** per batch – enforced.
3. The folder name and total image count are displayed.
4. Click **“Process All”**.
   - Images are processed **sequentially** with a live counter.
   - After completion, a **summary box** shows totals.
   - All results are displayed in a responsive **grid**.
5. Click **“Download All as ZIP”** – a ZIP file is generated containing every processed image (named with stone count). Your browser will prompt you where to save it.

### 🌗 Theme Toggle
- Click **“Dark Mode”** / **“Light Mode”** in the header.
- Your preference is saved in `localStorage` and persists across sessions.

---

## 🔧 API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/` | GET | Home page with cards |
| `/single` | GET | Single image detection page |
| `/batch` | GET | Batch processing page |
| `/predict` | POST | Upload single image, get detection result (JSON) |
| `/batch/process` | POST | Upload multiple files, get batch results (JSON) |
| `/health` | GET | Server health check |

### Example `/predict` Response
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
  "inference_time": 1.24,
  "result_url": "/static/results/result_1234567890.jpg"
}
```

---

## ⚙️ Technical Details

### Model Specifications
- **Architecture**: YOLOv11m (medium)
- **Input size**: 640×640 pixels
- **Format**: ONNX (CPU‑optimized)
- **Performance**: 83.5% mAP50, 84.5% precision, 82.7% recall
- **Classes**: 1 (kidney stone)

### Performance
| Metric | Value |
|--------|-------|
| Model load time | 2‑3 seconds (background thread) |
| Inference time | 1‑2 seconds per image (CPU) |
| Max concurrent requests | 1‑2 (CPU bound) |
| Batch size limit | 15 images (UI enforced) |

### System Requirements
| Component | Minimum | Recommended |
|-----------|---------|-------------|
| RAM | 4GB | 8GB |
| CPU | 4 cores | 8 cores |
| Storage | 1GB free | 2GB free |
| Browser | Chrome 90+ | Chrome 100+ |

---

## 🛠️ Development

### Run in Debug Mode
```bash
python app.py
# Access at http://localhost:5000
```

### Run with Production Server (Waitress)
```bash
python app.py
# Waitress serves on 0.0.0.0:5000 with 4 threads
```

### Test Model Loading
```bash
python -c "from utils.detector import detector; print('Model loaded:', detector.model_loaded)"
```

### Test API Health
```bash
curl http://localhost:5000/health
```

---

## 📝 Important Disclaimer

⚠️ **This application is for research and educational purposes only.**  
It is **NOT** a medical device and must **NOT** be used for:

- Clinical diagnosis
- Treatment planning
- Patient management

**Always consult qualified medical professionals** for proper diagnosis and treatment of kidney stones.

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository.
2. Create a feature branch (`git checkout -b feature/amazing-feature`).
3. Commit your changes (`git commit -m 'Add amazing feature'`).
4. Push to the branch (`git push origin feature/amazing-feature`).
5. Open a Pull Request.

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---

## 📞 Support

For issues, feature requests, or questions:
- Open a [GitHub Issue](https://github.com/yourusername/kidney-stone-detection/issues)
- Check the [Troubleshooting](#-troubleshooting) section

---

<div align="center">

**Made with ❤️ for medical AI research**

[⭐ Star this Project](https://github.com/yourusername/kidney-stone-detection) • [Report Bug](https://github.com/yourusername/kidney-stone-detection/issues) • [Request Feature](https://github.com/yourusername/kidney-stone-detection/issues)

</div>

---

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| **Model not loaded** | Wait 5 seconds for background loading. Ensure `models/best.onnx` exists. |
| **“Invalid file type”** | Use only JPG, PNG, BMP, TIFF. |
| **“File too large”** | Image must be under 10MB. |
| **Batch folder not working** | Use a folder with at least one valid image. Max 15 images. |
| **Download ZIP not working** | Check browser pop‑up blocker. Try Chrome/Firefox. |
| **Dark mode resets** | Clear browser localStorage for the site. |


