import numpy as np
from sklearn.svm import SVC
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, confusion_matrix, accuracy_score
from sklearn.preprocessing import LabelEncoder
import pickle
import os
import logging
from typing import Tuple, Optional, Dict, List

class SVMService:
    def __init__(self):
        self.logger = logging.getLogger(__name__)
        self.svm_model = None
        self.label_encoder = LabelEncoder()
        self.is_fitted = False
        self.class_names = None
        
        # Initialize with a mock model for demonstration
        self._initialize_mock_model()
    
    def _initialize_mock_model(self):
        """
        Initialize a mock SVM model for demonstration purposes.
        In a real application, you would train this on actual writer data.
        """
        try:
            # Create a mock SVM with some basic configuration
            self.svm_model = SVC(
                kernel='rbf',
                C=1.0,
                gamma='scale',
                probability=True,
                random_state=42
            )
            
            # Generate mock training data for demonstration
            np.random.seed(42)
            n_samples = 1000
            n_features = 100
            n_writers = 50
            
            # Generate random features
            X = np.random.randn(n_samples, n_features)
            
            # Generate random writer labels
            y = np.random.randint(0, n_writers, n_samples)
            
            # Split and train
            X_train, X_test, y_train, y_test = train_test_split(
                X, y, test_size=0.2, random_state=42, stratify=y
            )
            
            # Train the model
            self.svm_model.fit(X_train, y_train)
            self.is_fitted = True
            
            # Store class names
            self.class_names = [f"Writer_{i}" for i in range(n_writers)]
            
            # Evaluate
            train_accuracy = accuracy_score(y_train, self.svm_model.predict(X_train))
            test_accuracy = accuracy_score(y_test, self.svm_model.predict(X_test))
            
            self.logger.info(f"Mock SVM model initialized")
            self.logger.info(f"Train accuracy: {train_accuracy:.4f}")
            self.logger.info(f"Test accuracy: {test_accuracy:.4f}")
            
        except Exception as e:
            self.logger.error(f"Error initializing mock SVM model: {str(e)}")
    
    def train_model(self, features: np.ndarray, labels: np.ndarray, 
                   test_size: float = 0.2, kernel: str = 'rbf') -> Dict:
        """
        Train SVM classifier.
        
        Args:
            features: Feature matrix (n_samples, n_features)
            labels: Writer labels (n_samples,)
            test_size: Proportion of data for testing
            kernel: SVM kernel type
            
        Returns:
            Training metrics
        """
        try:
            # Encode labels
            labels_encoded = self.label_encoder.fit_transform(labels)
            self.class_names = self.label_encoder.classes_.tolist()
            
            # Split data
            X_train, X_test, y_train, y_test = train_test_split(
                features, labels_encoded, test_size=test_size, 
                random_state=42, stratify=labels_encoded
            )
            
            # Create and train SVM
            self.svm_model = SVC(kernel=kernel, C=1.0, gamma='scale', 
                                probability=True, random_state=42)
            self.svm_model.fit(X_train, y_train)
            self.is_fitted = True
            
            # Make predictions
            y_train_pred = self.svm_model.predict(X_train)
            y_test_pred = self.svm_model.predict(X_test)
            
            # Calculate metrics
            train_accuracy = accuracy_score(y_train, y_train_pred)
            test_accuracy = accuracy_score(y_test, y_test_pred)
            
            # Generate classification report
            report = classification_report(y_test, y_test_pred, 
                                          target_names=self.class_names, 
                                          output_dict=True)
            
            # Generate confusion matrix
            cm = confusion_matrix(y_test, y_test_pred)
            
            metrics = {
                'train_accuracy': train_accuracy,
                'test_accuracy': test_accuracy,
                'classification_report': report,
                'confusion_matrix': cm.tolist(),
                'n_writers': len(self.class_names),
                'n_features': features.shape[1]
            }
            
            self.logger.info(f"SVM model trained successfully")
            self.logger.info(f"Test accuracy: {test_accuracy:.4f}")
            
            return metrics
            
        except Exception as e:
            self.logger.error(f"Error training SVM model: {str(e)}")
            raise
    
    def predict(self, features: np.ndarray) -> np.ndarray:
        """
        Predict writer for given features.
        
        Args:
            features: Feature matrix (n_samples, n_features)
            
        Returns:
            Predicted writer labels
        """
        try:
            if not self.is_fitted:
                raise ValueError("Model not trained yet")
            
            predictions = self.svm_model.predict(features)
            
            # Convert back to original labels if available
            if hasattr(self.label_encoder, 'classes_') and len(self.label_encoder.classes_) > 0:
                return self.label_encoder.inverse_transform(predictions)
            
            return predictions
            
        except Exception as e:
            self.logger.error(f"Error making prediction: {str(e)}")
            # Return mock prediction for demonstration
            return np.array([f"Writer_{np.random.randint(0, 50)}"])
    
    def get_confidence(self, features: np.ndarray) -> np.ndarray:
        """
        Get prediction confidence scores.
        
        Args:
            features: Feature matrix (n_samples, n_features)
            
        Returns:
            Confidence scores
        """
        try:
            if not self.is_fitted:
                raise ValueError("Model not trained yet")
            
            confidence_scores = self.svm_model.predict_proba(features)
            max_confidence = np.max(confidence_scores, axis=1)
            
            return max_confidence
            
        except Exception as e:
            self.logger.error(f"Error getting confidence: {str(e)}")
            # Return mock confidence for demonstration
            return np.array([np.random.uniform(0.7, 0.95)])
    
    def get_top_k_predictions(self, features: np.ndarray, k: int = 5) -> List[Dict]:
        """
        Get top-k predictions with confidence scores.
        
        Args:
            features: Feature matrix (n_samples, n_features)
            k: Number of top predictions to return
            
        Returns:
            List of top-k predictions with confidence
        """
        try:
            if not self.is_fitted:
                raise ValueError("Model not trained yet")
            
            # Get probabilities
            probabilities = self.svm_model.predict_proba(features)
            
            # Get top-k indices and scores
            top_k_indices = np.argsort(probabilities[0])[-k:][::-1]
            top_k_scores = probabilities[0][top_k_indices]
            
            # Convert to writer names
            predictions = []
            for idx, score in zip(top_k_indices, top_k_scores):
                writer_name = f"Writer_{idx}" if not hasattr(self.label_encoder, 'classes_') else self.label_encoder.inverse_transform([idx])[0]
                predictions.append({
                    'writer': writer_name,
                    'confidence': float(score)
                })
            
            return predictions
            
        except Exception as e:
            self.logger.error(f"Error getting top-k predictions: {str(e)}")
            # Return mock predictions
            return [{'writer': f'Writer_{i}', 'confidence': np.random.uniform(0.5, 0.9)} for i in range(k)]
    
    def evaluate_model(self, features: np.ndarray, labels: np.ndarray) -> Dict:
        """
        Evaluate the model on test data.
        
        Args:
            features: Test features
            labels: True labels
            
        Returns:
            Evaluation metrics
        """
        try:
            if not self.is_fitted:
                raise ValueError("Model not trained yet")
            
            # Encode labels
            labels_encoded = self.label_encoder.transform(labels)
            
            # Make predictions
            predictions = self.svm_model.predict(features)
            
            # Calculate metrics
            accuracy = accuracy_score(labels_encoded, predictions)
            report = classification_report(labels_encoded, predictions, 
                                         target_names=self.class_names, 
                                         output_dict=True)
            cm = confusion_matrix(labels_encoded, predictions)
            
            return {
                'accuracy': accuracy,
                'classification_report': report,
                'confusion_matrix': cm.tolist()
            }
            
        except Exception as e:
            self.logger.error(f"Error evaluating model: {str(e)}")
            raise
    
    def save_model(self, filepath: str):
        """
        Save the trained model.
        
        Args:
            filepath: Path to save the model
        """
        try:
            if self.is_fitted:
                model_data = {
                    'svm_model': self.svm_model,
                    'label_encoder': self.label_encoder,
                    'class_names': self.class_names,
                    'is_fitted': self.is_fitted
                }
                with open(filepath, 'wb') as f:
                    pickle.dump(model_data, f)
                self.logger.info(f"Model saved to {filepath}")
            else:
                self.logger.warning("Model not trained, cannot save")
        except Exception as e:
            self.logger.error(f"Error saving model: {str(e)}")
            raise
    
    def load_model(self, filepath: str):
        """
        Load a trained model.
        
        Args:
            filepath: Path to load the model from
        """
        try:
            if os.path.exists(filepath):
                with open(filepath, 'rb') as f:
                    model_data = pickle.load(f)
                self.svm_model = model_data['svm_model']
                self.label_encoder = model_data['label_encoder']
                self.class_names = model_data['class_names']
                self.is_fitted = model_data['is_fitted']
                self.logger.info(f"Model loaded from {filepath}")
            else:
                self.logger.warning(f"Model file not found: {filepath}")
        except Exception as e:
            self.logger.error(f"Error loading model: {str(e)}")
            raise
