import numpy as np
import cv2
from skimage.feature import local_binary_pattern
from typing import Tuple
import logging

class LBPService:
    def __init__(self):
        self.logger = logging.getLogger(__name__)
    
    def extract_lbp_features(self, image: np.ndarray, radius: int = 1, n_points: int = 8) -> np.ndarray:
        """
        Extract Local Binary Pattern features from an image.
        
        Args:
            image: Preprocessed grayscale image
            radius: Radius of the sampling circle
            n_points: Number of sampling points on the circle
            
        Returns:
            LBP histogram features
        """
        try:
            # Ensure image is grayscale
            if len(image.shape) == 3:
                image = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
            
            # Extract LBP
            lbp = local_binary_pattern(image, n_points, radius, method='uniform')
            
            # Calculate histogram
            hist, _ = np.histogram(lbp.ravel(), bins=n_points + 2, range=(0, n_points + 2))
            
            # Normalize histogram
            hist = hist.astype("float")
            hist /= (hist.sum() + 1e-7)
            
            return hist
            
        except Exception as e:
            self.logger.error(f"Error extracting LBP features: {str(e)}")
            raise
    
    def extract_lbp_image(self, image: np.ndarray, radius: int = 1, n_points: int = 8) -> np.ndarray:
        """
        Extract LBP image for visualization.
        
        Args:
            image: Preprocessed grayscale image
            radius: Radius of the sampling circle
            n_points: Number of sampling points on the circle
            
        Returns:
            LBP image
        """
        try:
            # Ensure image is grayscale
            if len(image.shape) == 3:
                image = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
            
            # Extract LBP
            lbp = local_binary_pattern(image, n_points, radius, method='uniform')
            
            return lbp.astype(np.uint8)
            
        except Exception as e:
            self.logger.error(f"Error extracting LBP image: {str(e)}")
            raise
    
    def get_lbp_parameters_range(self) -> dict:
        """
        Get recommended ranges for LBP parameters.
        
        Returns:
            Dictionary with parameter ranges
        """
        return {
            "radius": {"min": 1, "max": 5, "default": 1},
            "n_points": {"min": 8, "max": 24, "step": 8, "default": 8}
        }
