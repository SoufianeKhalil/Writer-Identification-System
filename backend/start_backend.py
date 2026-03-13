#!/usr/bin/env python3
"""
Backend startup script with debugging and error handling
"""
import uvicorn
import logging
import sys
import os

# Configure detailed logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('backend.log'),
        logging.StreamHandler(sys.stdout)
    ]
)

logger = logging.getLogger(__name__)

def check_dependencies():
    """Check if all required dependencies are available"""
    try:
        import fastapi
        import uvicorn
        import cv2
        import numpy as np
        import sklearn
        import skimage
        from PIL import Image
        import aiofiles
        logger.info("All dependencies imported successfully")
        return True
    except ImportError as e:
        logger.error(f"Missing dependency: {e}")
        return False

def check_directories():
    """Check if required directories exist"""
    dirs_to_check = ['uploads', 'services', 'utils', 'models']
    for dir_name in dirs_to_check:
        if not os.path.exists(dir_name):
            logger.warning(f"Directory {dir_name} does not exist, creating it...")
            os.makedirs(dir_name, exist_ok=True)
        else:
            logger.info(f"Directory {dir_name} exists")

def main():
    logger.info("Starting Writer Identification Backend...")
    
    # Check dependencies
    if not check_dependencies():
        logger.error("Dependency check failed. Please install requirements: pip install -r requirements.txt")
        sys.exit(1)
    
    # Check directories
    check_directories()
    
    # Start the server
    logger.info("Starting FastAPI server on http://localhost:8000")
    logger.info("API Documentation: http://localhost:8000/docs")
    logger.info("Health Check: http://localhost:8000/health")
    
    try:
        uvicorn.run(
            "main:app",
            host="0.0.0.0",
            port=8000,
            reload=True,
            log_level="info"
        )
    except Exception as e:
        logger.error(f"Failed to start server: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()
