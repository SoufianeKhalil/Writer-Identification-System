import numpy as np
import cv2
from PIL import Image
import io
from typing import Tuple
import logging

class ImageProcessor:
    def __init__(self):
        self.logger = logging.getLogger(__name__)
        self.target_size = (256, 256)  # Standard size for handwriting analysis
    
    def preprocess_image(self, image_data: bytes) -> np.ndarray:
        """
        Preprocess uploaded image for LBP feature extraction.
        
        Args:
            image_data: Raw image bytes
            
        Returns:
            Preprocessed grayscale image
        """
        try:
            # Convert bytes to PIL Image
            image = Image.open(io.BytesIO(image_data))
            
            # Convert to grayscale
            if image.mode != 'L':
                image = image.convert('L')
            
            # Convert to numpy array
            img_array = np.array(image)
            
            # Apply preprocessing steps
            processed_img = self._apply_preprocessing(img_array)
            
            return processed_img
            
        except Exception as e:
            self.logger.error(f"Error preprocessing image: {str(e)}")
            raise
    
    def _apply_preprocessing(self, image: np.ndarray) -> np.ndarray:
        """
        Apply standard preprocessing for handwriting analysis.
        
        Args:
            image: Input grayscale image
            
        Returns:
            Preprocessed image
        """
        try:
            # Resize to standard size
            resized = cv2.resize(image, self.target_size, interpolation=cv2.INTER_AREA)
            
            # Apply adaptive thresholding to enhance text
            binary = cv2.adaptiveThreshold(
                resized, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, 
                cv2.THRESH_BINARY, 11, 2
            )
            
            # Apply morphological operations to remove noise
            kernel = np.ones((2, 2), np.uint8)
            cleaned = cv2.morphologyEx(binary, cv2.MORPH_CLOSE, kernel)
            cleaned = cv2.morphologyEx(cleaned, cv2.MORPH_OPEN, kernel)
            
            # Apply Gaussian blur for smoothing
            smoothed = cv2.GaussianBlur(cleaned, (3, 3), 0)
            
            return smoothed
            
        except Exception as e:
            self.logger.error(f"Error in preprocessing steps: {str(e)}")
            # Fallback to basic resizing
            return cv2.resize(image, self.target_size, interpolation=cv2.INTER_AREA)
    
    def enhance_contrast(self, image: np.ndarray) -> np.ndarray:
        """
        Enhance image contrast using CLAHE.
        
        Args:
            image: Input grayscale image
            
        Returns:
            Contrast-enhanced image
        """
        try:
            clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
            enhanced = clahe.apply(image)
            return enhanced
        except Exception as e:
            self.logger.error(f"Error enhancing contrast: {str(e)}")
            return image
    
    def normalize_image(self, image: np.ndarray) -> np.ndarray:
        """
        Normalize image pixel values to [0, 1] range.
        
        Args:
            image: Input image
            
        Returns:
            Normalized image
        """
        try:
            normalized = image.astype(np.float32) / 255.0
            return normalized
        except Exception as e:
            self.logger.error(f"Error normalizing image: {str(e)}")
            return image
    
    def extract_text_regions(self, image: np.ndarray) -> list:
        """
        Extract text regions from the image using contour detection.
        
        Args:
            image: Input preprocessed image
            
        Returns:
            List of bounding boxes for text regions
        """
        try:
            # Find contours
            contours, _ = cv2.findContours(
                image, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE
            )
            
            # Filter contours based on area and aspect ratio
            text_regions = []
            min_area = 100
            max_area = image.shape[0] * image.shape[1] * 0.5
            
            for contour in contours:
                area = cv2.contourArea(contour)
                if min_area < area < max_area:
                    x, y, w, h = cv2.boundingRect(contour)
                    aspect_ratio = w / h
                    
                    # Typical text aspect ratio range
                    if 0.2 < aspect_ratio < 10:
                        text_regions.append((x, y, w, h))
            
            return text_regions
            
        except Exception as e:
            self.logger.error(f"Error extracting text regions: {str(e)}")
            return []
    
    def crop_text_regions(self, image: np.ndarray, regions: list) -> list:
        """
        Crop text regions from the image.
        
        Args:
            image: Input image
            regions: List of bounding boxes
            
        Returns:
            List of cropped text region images
        """
        try:
            cropped_regions = []
            for x, y, w, h in regions:
                # Add some padding
                padding = 5
                x_start = max(0, x - padding)
                y_start = max(0, y - padding)
                x_end = min(image.shape[1], x + w + padding)
                y_end = min(image.shape[0], y + h + padding)
                
                cropped = image[y_start:y_end, x_start:x_end]
                cropped_regions.append(cropped)
            
            return cropped_regions
            
        except Exception as e:
            self.logger.error(f"Error cropping text regions: {str(e)}")
            return []
    
    def get_image_info(self, image_data: bytes) -> dict:
        """
        Get basic information about the uploaded image.
        
        Args:
            image_data: Raw image bytes
            
        Returns:
            Dictionary with image information
        """
        try:
            image = Image.open(io.BytesIO(image_data))
            
            info = {
                'format': image.format,
                'mode': image.mode,
                'size': image.size,
                'has_transparency': image.mode in ('RGBA', 'LA') or 'transparency' in image.info
            }
            
            return info
            
        except Exception as e:
            self.logger.error(f"Error getting image info: {str(e)}")
            return {}
    
    def validate_image(self, image_data: bytes) -> Tuple[bool, str]:
        """
        Validate if the uploaded file is a valid image.
        
        Args:
            image_data: Raw image bytes
            
        Returns:
            Tuple of (is_valid, error_message)
        """
        try:
            # Try to open the image
            image = Image.open(io.BytesIO(image_data))
            
            # Check if image is too small or too large
            if image.size[0] < 50 or image.size[1] < 50:
                return False, "Image is too small (minimum 50x50 pixels)"
            
            if image.size[0] > 5000 or image.size[1] > 5000:
                return False, "Image is too large (maximum 5000x5000 pixels)"
            
            # Check file size (limit to 10MB)
            if len(image_data) > 10 * 1024 * 1024:
                return False, "Image file is too large (maximum 10MB)"
            
            return True, ""
            
        except Exception as e:
            return False, f"Invalid image file: {str(e)}"
