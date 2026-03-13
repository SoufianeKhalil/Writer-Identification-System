import numpy as np
from sklearn.decomposition import PCA
from sklearn.preprocessing import StandardScaler
from typing import Optional, Tuple
import pickle
import os
import logging

class PCAService:
    def __init__(self):
        self.logger = logging.getLogger(__name__)
        self.pca_model = None
        self.scaler = StandardScaler()
        self.is_fitted = False
        
    def fit_pca(self, features: np.ndarray, n_components: Optional[int] = None) -> PCA:
        """
        Fit PCA on the provided features.
        
        Args:
            features: Feature matrix (n_samples, n_features)
            n_components: Number of components to keep
            
        Returns:
            Fitted PCA model
        """
        try:
            # Standardize features
            features_scaled = self.scaler.fit_transform(features)
            
            # Determine number of components if not specified
            if n_components is None:
                n_components = min(50, features.shape[1])
            
            # Fit PCA
            self.pca_model = PCA(n_components=n_components)
            self.pca_model.fit(features_scaled)
            self.is_fitted = True
            
            self.logger.info(f"PCA fitted with {n_components} components")
            self.logger.info(f"Explained variance ratio: {sum(self.pca_model.explained_variance_ratio_):.4f}")
            
            return self.pca_model
            
        except Exception as e:
            self.logger.error(f"Error fitting PCA: {str(e)}")
            raise
    
    def reduce_dimensions(self, features: np.ndarray, n_components: Optional[int] = None) -> np.ndarray:
        """
        Reduce dimensionality using PCA.
        
        Args:
            features: Feature vector or matrix
            n_components: Number of components to keep
            
        Returns:
            Reduced features
        """
        try:
            # If features are 1D, reshape to 2D
            if features.ndim == 1:
                features = features.reshape(1, -1)
            
            # Fit PCA if not already fitted
            if not self.is_fitted:
                # For single sample, we can't fit PCA
                # Return original features or use a mock reduction
                if features.shape[0] == 1:
                    # Simple dimensionality reduction for demonstration
                    if n_components and features.shape[1] > n_components:
                        # Take first n_components
                        return features[0, :n_components]
                    return features[0]
                else:
                    self.fit_pca(features, n_components)
            
            # Standardize features
            features_scaled = self.scaler.transform(features)
            
            # Apply PCA
            reduced_features = self.pca_model.transform(features_scaled)
            
            # Return 1D if input was 1D
            if features.shape[0] == 1:
                return reduced_features[0]
            
            return reduced_features
            
        except Exception as e:
            self.logger.error(f"Error reducing dimensions: {str(e)}")
            # Fallback: return truncated original features
            if n_components and features.shape[-1] > n_components:
                if features.ndim == 1:
                    return features[:n_components]
                else:
                    return features[:, :n_components]
            return features
    
    def get_explained_variance(self) -> Optional[np.ndarray]:
        """
        Get explained variance ratio for fitted PCA.
        
        Returns:
            Explained variance ratio array or None if not fitted
        """
        if self.is_fitted and self.pca_model:
            return self.pca_model.explained_variance_ratio_
        return None
    
    def get_cumulative_variance(self) -> Optional[np.ndarray]:
        """
        Get cumulative explained variance ratio.
        
        Returns:
            Cumulative explained variance ratio array or None if not fitted
        """
        explained_var = self.get_explained_variance()
        if explained_var is not None:
            return np.cumsum(explained_var)
        return None
    
    def save_model(self, filepath: str):
        """
        Save PCA model and scaler.
        
        Args:
            filepath: Path to save the model
        """
        try:
            if self.is_fitted and self.pca_model:
                model_data = {
                    'pca': self.pca_model,
                    'scaler': self.scaler,
                    'is_fitted': self.is_fitted
                }
                with open(filepath, 'wb') as f:
                    pickle.dump(model_data, f)
                self.logger.info(f"PCA model saved to {filepath}")
            else:
                self.logger.warning("PCA model not fitted, cannot save")
        except Exception as e:
            self.logger.error(f"Error saving PCA model: {str(e)}")
            raise
    
    def load_model(self, filepath: str):
        """
        Load PCA model and scaler.
        
        Args:
            filepath: Path to load the model from
        """
        try:
            if os.path.exists(filepath):
                with open(filepath, 'rb') as f:
                    model_data = pickle.load(f)
                self.pca_model = model_data['pca']
                self.scaler = model_data['scaler']
                self.is_fitted = model_data['is_fitted']
                self.logger.info(f"PCA model loaded from {filepath}")
            else:
                self.logger.warning(f"PCA model file not found: {filepath}")
        except Exception as e:
            self.logger.error(f"Error loading PCA model: {str(e)}")
            raise
    
    def get_optimal_components(self, features: np.ndarray, variance_threshold: float = 0.95) -> int:
        """
        Get optimal number of components for desired variance threshold.
        
        Args:
            features: Feature matrix
            variance_threshold: Desired cumulative variance threshold
            
        Returns:
            Optimal number of components
        """
        try:
            # Fit PCA with all components
            temp_pca = PCA()
            features_scaled = self.scaler.fit_transform(features)
            temp_pca.fit(features_scaled)
            
            # Find optimal number of components
            cumulative_var = np.cumsum(temp_pca.explained_variance_ratio_)
            optimal_components = np.argmax(cumulative_var >= variance_threshold) + 1
            
            return min(optimal_components, features.shape[1])
            
        except Exception as e:
            self.logger.error(f"Error calculating optimal components: {str(e)}")
            return min(50, features.shape[1])
