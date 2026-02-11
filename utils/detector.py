"""
YOLOv11m Kidney Stone Detector
Optimized for CPU, matches Colab accuracy exactly
"""
import cv2
import numpy as np
from ultralytics import YOLO
import threading
import time
import os

class FastKidneyStoneDetector:
    """
    Fast YOLOv11m detector with background loading
    Uses same settings as Colab for identical results
    """
    
    # Singleton instance
    _instance = None
    _lock = threading.Lock()
    
    def __new__(cls):
        if cls._instance is None:
            with cls._lock:
                if cls._instance is None:
                    cls._instance = super(FastKidneyStoneDetector, cls).__new__(cls)
        return cls._instance
    
    def __init__(self):
        if not hasattr(self, 'initialized'):
            self.model = None
            self.model_loaded = False
            self.loading = False
            self.model_name = "YOLOv11m"
            self._load_in_background()
    
    def _load_in_background(self):
        """Load model in background thread - doesn't block app startup"""
        if self.loading or self.model_loaded:
            return
            
        def load_model():
            try:
                self.loading = True
                print(f"⏳ Loading {self.model_name} model in background...")
                
                # Load ONNX model (same as Colab)
                model_path = "models/best.onnx"
                
                # This is the EXACT same way Colab loads it
                self.model = YOLO(model_path, task='detect')
                
                # Test with a simple image to verify
                test_img = np.zeros((640, 640, 3), dtype=np.uint8)
                self.model.predict(test_img, verbose=False)
                
                self.model_loaded = True
                print(f"✅ {self.model_name} model loaded successfully!")
                
            except Exception as e:
                print(f"❌ Model loading failed: {e}")
                self.model_loaded = False
            finally:
                self.loading = False
        
        # Start loading in background thread
        thread = threading.Thread(target=load_model, daemon=True)
        thread.start()
    
    def wait_for_model(self, timeout=30):
        """Wait for model to load if not ready"""
        start = time.time()
        while not self.model_loaded and (time.time() - start) < timeout:
            time.sleep(0.1)
        return self.model_loaded
    
    def predict(self, image_path, conf_threshold=0.25, iou_threshold=0.45):
        """
        Run inference - EXACT same parameters as Colab
        Returns: dict with detections
        """
        # Wait for model if not ready
        if not self.model_loaded:
            if not self.wait_for_model():
                return {
                    "success": False,
                    "error": "Model failed to load",
                    "stone_count": 0
                }
        
        try:
            # Start timer
            start_time = time.time()
            
            # Run inference (same as Colab)
            results = self.model.predict(
                source=image_path,
                conf=conf_threshold,      # Same confidence threshold
                iou=iou_threshold,        # Same NMS threshold
                imgsz=640,                # Same input size
                device='cpu',             # CPU inference
                max_det=100,              # Maximum detections
                verbose=False             # No console spam
            )
            
            inference_time = time.time() - start_time
            
            # Read original image
            image = cv2.imread(image_path)
            if image is None:
                return {
                    "success": False,
                    "error": "Could not read image",
                    "stone_count": 0
                }
            
            height, width = image.shape[:2]
            result_image = image.copy()
            detections = []
            
            # Process results if any
            if results and len(results) > 0 and results[0].boxes is not None:
                boxes = results[0].boxes
                
                for box in boxes:
                    # Get box coordinates (already in pixels)
                    x1, y1, x2, y2 = box.xyxy[0].tolist()
                    confidence = box.conf[0].item()
                    
                    # Convert to integers
                    x1, y1, x2, y2 = int(x1), int(y1), int(x2), int(y2)
                    
                    # Clip to image boundaries
                    x1 = max(0, min(x1, width))
                    y1 = max(0, min(y1, height))
                    x2 = max(0, min(x2, width))
                    y2 = max(0, min(y2, height))
                    
                    # Skip too small boxes (likely false positives)
                    if (x2 - x1) < 5 or (y2 - y1) < 5:
                        continue
                    
                    # Skip too large boxes (shouldn't happen with kidney stones)
                    if (x2 - x1) > width * 0.5 or (y2 - y1) > height * 0.5:
                        continue
                    
                    # Add detection
                    detections.append({
                        'bbox': [x1, y1, x2, y2],
                        'confidence': float(confidence),
                        'class_name': 'kidney_stone'
                    })
                    
                    # Draw on image
                    color = (0, 255, 0)  # Green
                    cv2.rectangle(result_image, (x1, y1), (x2, y2), color, 2)
                    
                    # Draw confidence label
                    label = f"{confidence:.2f}"
                    cv2.putText(result_image, label, (x1, y1 - 10),
                              cv2.FONT_HERSHEY_SIMPLEX, 0.5, color, 2)
            
            # Save result image
            timestamp = int(time.time())
            result_filename = f"result_{timestamp}.jpg"
            result_path = os.path.join('static', 'results', result_filename)
            
            # Create directory if not exists
            os.makedirs(os.path.dirname(result_path), exist_ok=True)
            cv2.imwrite(result_path, result_image)
            
            return {
                "success": True,
                "detections": detections,
                "stone_count": len(detections),
                "result_path": result_path,
                "result_url": f"/static/results/{result_filename}",
                "original_url": f"/static/uploads/{os.path.basename(image_path)}",
                "inference_time": round(inference_time, 3),
                "message": f"Found {len(detections)} kidney stone(s)"
            }
            
        except Exception as e:
            return {
                "success": False,
                "error": str(e),
                "stone_count": 0
            }

# Global instance for Flask app
detector = FastKidneyStoneDetector()