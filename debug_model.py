#!/usr/bin/env python
"""
Test script for batch processing of kidney stone images
Run from command line: python test_batch.py
"""
import os
import sys

# Add current directory to path
sys.path.append('.')

from utils.batch_processor import batch_processor

def main():
    print("🧪 Testing Batch Image Processor")
    print("=" * 50)
    
    # Example folder path - change this to your test folder
    test_folder = r"testImages"  # Your test images folder
    
    if not os.path.exists(test_folder):
        print(f"❌ Test folder '{test_folder}' not found!")
        print("Creating a sample folder with a test image...")
        os.makedirs(test_folder, exist_ok=True)
        
        # Copy one test image if exists
        if os.path.exists("static/uploads") and os.listdir("static/uploads"):
            import shutil
            sample_images = os.listdir("static/uploads")[:3]
            for img in sample_images:
                src = os.path.join("static/uploads", img)
                dst = os.path.join(test_folder, img)
                shutil.copy2(src, dst)
                print(f"  Copied {img} to test folder")
        else:
            print("  Please add some test images to the 'testImages' folder")
            return
    
    # Run batch processing
    print(f"📁 Processing folder: {test_folder}")
    print("⏳ This may take a few seconds...")
    
    result = batch_processor.process_folder(
        folder_path=test_folder,
        output_dir="batch_results"
    )
    
    if result["success"]:
        print("\n✅ Batch processing completed successfully!")
        print(f"📊 Summary: {result['summary']}")
        
        # Show first few results
        print("\n📋 Sample results (first 3 images):")
        for i, res in enumerate(result["results"][:3]):
            if res.get("success"):
                print(f"  {i+1}. {res.get('original_filename')}: "
                      f"{res.get('stone_count')} stone(s)")
            else:
                print(f"  {i+1}. {res.get('original_filename')}: FAILED")
    else:
        print(f"❌ Batch processing failed: {result.get('error')}")

if __name__ == "__main__":
    main()