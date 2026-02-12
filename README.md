```markdown
# 🩺 Kidney Stone Detection · YOLOv11m

<div align="center">

![Flask](https://img.shields.io/badge/Flask-3.0.0-000?logo=flask)
![YOLOv11](https://img.shields.io/badge/YOLOv11m-8.4.13-red?logo=ultralytics)
![Python](https://img.shields.io/badge/Python-3.10+-blue?logo=python)
![ONNX](https://img.shields.io/badge/ONNX-CPU-005C8C?logo=onnx)
![License](https://img.shields.io/badge/License-MIT-yellow)

**Fast, modern, and research‑ready kidney stone detection.**  
Drag & drop · Batch folder · Dark mode · ONNX CPU inference

</div>

---

## ✨ Highlights

- **🖼️ Single image** – upload, preview, detect, download, summary card.
- **📁 Batch processing** – select a folder (max 15 images), live progress, per‑image summary, ZIP download.
- **🌗 Dark / Light theme** – toggle once, persists via `localStorage`.
- **⚡ CPU optimized** – YOLOv11m exported to ONNX, 1‑2s per image.
- **🎯 Colab‑accurate** – 83.5% mAP50, same model as Google Colab.
- **🧹 Auto cleanup** – old uploads removed after 30 minutes.
- **📘 Built‑in guides** – About, Help pages with footer navigation.

---

## 🚀 Quick start

```bash
# 1. Clone & enter
git clone https://github.com/FarazKhanAI/KidneyStoneDetection.git
cd KidneyStoneDetection

# 2. Create environment (conda)
conda create -n kidney_stone python=3.10.14 -y
conda activate kidney_stone

# 3. Install dependencies
pip install -r requirements.txt

# 4. Add your trained model
mkdir models
# place your best.onnx inside models/

# 5. Run!
python app.py
```

Open **http://localhost:5000** – ready to use.

---

## 🧭 How to use

| Mode | Steps |
|------|-------|
| **Single** | Upload image → Detect → View result + summary → Download |
| **Batch**  | Select folder (≤15 images) → Process → Live progress → Grid of results → ZIP download |

Theme toggle, back buttons, and “Upload New” buttons guide you naturally.

---

## 🏗️ Tech stack

| Layer       | Tools |
|-------------|-------|
| Backend     | Flask, Waitress |
| Model       | YOLOv11m · ONNX · Ultralytics |
| Frontend    | HTML5, CSS3 (variables), vanilla JS |
| Image       | OpenCV, Pillow, NumPy |
| Assets      | JSZip, localStorage |

---

## 📁 Project structure (condensed)

```
KidneyStoneDetection/
├── app.py
├── requirements.txt
├── models/
│   └── best.onnx
├── static/
│   ├── css/style.css
│   └── js/{theme,single,batch}.js
├── templates/
│   ├── base.html
│   ├── index.html
│   ├── single.html
│   ├── batch.html
│   ├── about.html
│   └── help.html
└── utils/
    ├── detector.py
    ├── batch_processor.py
    └── helpers.py
```

---

## 🔌 API endpoints

| Endpoint       | Method | Description |
|----------------|--------|-------------|
| `/`            | GET    | Home page (cards) |
| `/single`      | GET    | Single image page |
| `/batch`       | GET    | Batch processing page |
| `/predict`     | POST   | Single image → detection |
| `/batch/process`| POST  | Multiple files → batch results |
| `/about`       | GET    | About page |
| `/help`        | GET    | Help page |
| `/health`      | GET    | Server status |

---

## ⚠️ Disclaimer

> **Research & educational use only.**  
> Not a medical device. Do not use for clinical diagnosis.  
> Always consult a qualified professional.

---

## 🤝 Contributing

1. Fork the repo  
2. Create a feature branch  
3. Commit changes  
4. Push & open a Pull Request  

Issues and feature requests are welcome.

---

## 📄 License

MIT © FarazKhanAI

---

<div align="center">
  <a href="https://github.com/FarazKhanAI/KidneyStoneDetection">🐙 GitHub</a> ·
  <a href="#-quick-start">⚡ Quick Start</a> ·
  <a href="#-disclaimer">⚠️ Disclaimer</a>
</div>
```