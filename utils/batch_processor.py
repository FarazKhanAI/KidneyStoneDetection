"""
Batch Processor for Multiple Kidney Stone Images
Returns results without saving files
"""
import os
import cv2
import time
from datetime import datetime
from .detector import detector
from .helpers import allowed_file

class BatchImageProcessor:
    """
    Process multiple kidney stone images in a folder
    Returns results immediately, doesn't save files
    """
    
    def __init__(self):
        self.results = []
        self.summary = {}
        self.total_stones = 0
    
    def process_images(self, image_paths):
        """
        Process list of image paths
        Returns results without saving files
        
        Args:
            image_paths: List of image file paths
        
        Returns:
            Dictionary with batch processing results
        """
        print(f"Processing {len(image_paths)} image(s)...")
        
        # Wait for model if not loaded
        if not detector.model_loaded:
            print("Waiting for model to load...")
            if not detector.wait_for_model(30):
                return {
                    "success": False,
                    "error": "Model failed to load",
                    "results": []
                }
        
        # Process each image
        self.results = []
        start_time = time.time()
        
        for i, image_path in enumerate(image_paths):
            filename = os.path.basename(image_path)
            print(f"[{i+1}/{len(image_paths)}] Processing: {filename}")
            
            try:
                # Use existing detector to process single image
                result = detector.predict(image_path)
                
                if result["success"]:
                    # Read the result image to encode as base64
                    result_image = cv2.imread(result["result_path"])
                    
                    # Convert to base64 for web display
                    import base64
                    _, buffer = cv2.imencode('.jpg', result_image)
                    result_base64 = base64.b64encode(buffer).decode('utf-8')
                    
                    # Update result with base64 image
                    result["image_base64"] = f"data:image/jpeg;base64,{result_base64}"
                    result["original_filename"] = filename
                    
                    self.results.append(result)
                    self.total_stones += result["stone_count"]
                    
                    print(f"  Found {result['stone_count']} stone(s) in {result['inference_time']}s")
                else:
                    print(f"  Failed: {result.get('error', 'Unknown error')}")
                    self.results.append({
                        "success": False,
                        "error": result.get("error"),
                        "original_filename": filename,
                        "image_base64": None
                    })
                    
            except Exception as e:
                print(f"  Error processing {filename}: {e}")
                self.results.append({
                    "success": False,
                    "error": str(e),
                    "original_filename": filename,
                    "image_base64": None
                })
        
        # Calculate summary
        processing_time = time.time() - start_time
        successful = sum(1 for r in self.results if r.get("success", False))
        
        self.summary = {
            "total_images": len(image_paths),
            "successful": successful,
            "failed": len(image_paths) - successful,
            "total_stones": self.total_stones,
            "total_time": round(processing_time, 2),
            "avg_time": round(processing_time / len(image_paths), 2) if image_paths else 0,
            "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        }
        
        print(f"\nBatch processing complete!")
        print(f"Successfully processed: {successful}/{len(image_paths)} images")
        print(f"Total stones detected: {self.total_stones}")
        print(f"Total time: {processing_time:.2f}s")
        
        return {
            "success": True,
            "summary": self.summary,
            "results": self.results
        }
    
    def process_folder(self, folder_path):
        """
        Process all images in a folder
        
        Args:
            folder_path: Path to folder containing images
        
        Returns:
            Dictionary with results
        """
        if not os.path.exists(folder_path):
            return {
                "success": False,
                "error": f"Folder not found: {folder_path}",
                "results": []
            }
        
        # Get all image files in folder
        image_paths = []
        for file in os.listdir(folder_path):
            if allowed_file(file):
                image_paths.append(os.path.join(folder_path, file))
        
        if not image_paths:
            return {
                "success": False,
                "error": f"No image files found in {folder_path}",
                "results": []
            }
        
        return self.process_images(image_paths)

# Create a global instance
batch_processor = BatchImageProcessor()