import cv2
import numpy as np
from ultralytics import YOLO

def test_colab_vs_local():
    """Test if local inference matches Colab"""
    
    print("🔍 Testing consistency between Colab and Local...")
    
    # Load model same as Colab
    model_path = "models/best.onnx"
    model = YOLO(model_path, task='detect')
    
    # Test multiple images
    test_images = [
        "testImages/STONE-1050-_jpg.rf.9928b6d97cb64a9d5033984279fcde8c.jpg",
        "testImages/STONE-1020-_jpg.rf.2f33a14c942b62f91a254da73e14b69f.jpg",
        "testImages/NORMAL-944-_jpg.rf.a91fc15d08289ad60dd3ddcc657959a2.jpg"
    ]
    
    for img_path in test_images:
        print(f"\n📊 Testing: {img_path}")
        
        # Run inference
        results = model.predict(
            source=img_path,
            conf=0.25,
            iou=0.45,
            imgsz=640,
            device='cpu',
            verbose=False
        )
        
        if results and results[0].boxes is not None:
            boxes = results[0].boxes
            print(f"  Detections: {len(boxes)}")
            
            for i, box in enumerate(boxes):
                x1, y1, x2, y2 = box.xyxy[0].tolist()
                confidence = box.conf[0].item()
                print(f"    Stone {i+1}: conf={confidence:.3f}, bbox=[{x1:.1f}, {y1:.1f}, {x2:.1f}, {y2:.1f}]")
            
            # Visualize
            image = cv2.imread(img_path)
            for box in boxes:
                x1, y1, x2, y2 = map(int, box.xyxy[0].tolist())
                confidence = box.conf[0].item()
                
                cv2.rectangle(image, (x1, y1), (x2, y2), (0, 255, 0), 2)
                cv2.putText(image, f"{confidence:.2f}", (x1, y1-10),
                           cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0,255,0), 2)
            
            # Show image
            cv2.imshow(img_path, cv2.resize(image, (600, 400)))
            cv2.waitKey(1000)
        else:
            print(f"  No detections")
    
    cv2.destroyAllWindows()
    
    print("\n✅ Test complete. Compare with Colab results.")

def test_with_different_confidences():
    """Test with different confidence thresholds"""
    
    print("\n🎯 Testing with different confidence thresholds...")
    
    model_path = "models/best.onnx"
    model = YOLO(model_path, task='detect')
    
    img_path = "testImages/STONE-1050-_jpg.rf.9928b6d97cb64a9d5033984279fcde8c.jpg"
    
    for conf_threshold in [0.1, 0.15, 0.2, 0.25, 0.3, 0.4, 0.5]:
        print(f"\n  Confidence threshold: {conf_threshold}")
        
        results = model.predict(
            source=img_path,
            conf=conf_threshold,
            iou=0.45,
            imgsz=640,
            device='cpu',
            verbose=False
        )
        
        if results and results[0].boxes is not None:
            print(f"    Detections: {len(results[0].boxes)}")
        else:
            print(f"    No detections")

if __name__ == "__main__":
    test_colab_vs_local()
    test_with_different_confidences()