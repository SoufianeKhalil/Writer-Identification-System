import { useState, useCallback } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const API_BASE_URL = 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

api.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    // Use the same error extraction utility to prevent error object issues
    const message = extractErrorMessage(error, 'An error occurred');
    toast.error(message);
    return Promise.reject(error);
  }
);

// Utility function to extract error message from FastAPI validation errors
const extractErrorMessage = (err, defaultErrorMessage = 'Request failed') => {
  // Handle 422 validation errors specifically
  if (err?.response?.status === 422) {
    const validationData = err.response.data;
    
    // Handle FastAPI validation error format
    if (validationData?.detail && Array.isArray(validationData.detail)) {
      // Extract the first validation error message
      const firstError = validationData.detail[0];
      if (firstError?.msg && typeof firstError.msg === 'string') {
        return firstError.msg;
      }
    } else if (validationData?.detail) {
      // Handle single validation error
      if (typeof validationData.detail === 'string') {
        return validationData.detail;
      } else if (validationData.detail?.msg && typeof validationData.detail.msg === 'string') {
        return validationData.detail.msg;
      }
    }
  }
  
  // Handle other error types with type checking
  const fallbackMessage = err?.response?.data?.detail || 
                          err?.message || 
                          typeof err === 'string' ? err : 
                          defaultErrorMessage;
  
  // Ensure we always return a string
  if (typeof fallbackMessage === 'string') {
    return fallbackMessage;
  } else if (fallbackMessage && typeof fallbackMessage === 'object') {
    // If it's an object with a msg property, extract it
    if (fallbackMessage.msg && typeof fallbackMessage.msg === 'string') {
      return fallbackMessage.msg;
    }
    // Convert to string representation
    try {
      return JSON.stringify(fallbackMessage);
    } catch (e) {
      return defaultErrorMessage;
    }
  }
  
  return defaultErrorMessage;
};

export const useWriterIdentification = () => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState(null);

  const predictWriter = useCallback(async (file, config) => {
    console.log('predictWriter called with file:', file.name, 'config:', config);
    setIsProcessing(true);
    setError(null);

    try {
      // First check if backend is responsive
      console.log('Checking backend health...');
      try {
        await api.get('/health', { timeout: 5000 });
        console.log('Backend health check passed');
      } catch (healthErr) {
        console.error('Backend health check failed:', healthErr);
        throw new Error('Backend server is not responding. Please ensure the backend is running on http://localhost:8000');
      }

      const formData = new FormData();
      formData.append('file', file);
      
      // Add configuration parameters with proper type conversion
      Object.keys(config).forEach(key => {
        if (config[key] !== null && config[key] !== undefined) {
          // Convert numeric parameters to numbers
          let value = config[key];
          if (key === 'radius' || key === 'n_points' || key === 'n_components') {
            value = Number(value);
          } else if (key === 'use_pca') {
            value = Boolean(value);
          }
          formData.append(key, value);
          console.log(`Adding parameter: ${key} = ${value}`);
        }
      });

      console.log('Sending file...', formData);
      console.log('FormData entries:');
      for (let [key, value] of formData.entries()) {
        console.log(`${key}:`, value);
      }
      
      console.log('Making API call to /predict...');
      const response = await api.post('/predict', formData, {
        // Remove Content-Type header to let browser set it automatically with boundary
        timeout: 60000, // 60 second timeout for prediction
      });
      console.log('response received:', response);

      toast.success('Writer identified successfully!');
      return response;
    } catch (err) {
      console.error('Error in predictWriter:', err);
      console.error('Error response:', err.response);
      console.error('Error status:', err.response?.status);
      console.error('Error data:', err.response?.data);
      
      // Extract error message using utility function
      const errorMessage = extractErrorMessage(err, 'Prediction failed');
      console.log('Extracted error message:', errorMessage);
      
      // Always store only the error message string, never the error object
      setError(errorMessage);
      throw err;
    } finally {
      setIsProcessing(false);
    }
  }, []);

  const extractFeatures = useCallback(async (file, config) => {
    setIsProcessing(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);
      
      // Add configuration parameters with proper type conversion
      Object.keys(config).forEach(key => {
        if (config[key] !== null && config[key] !== undefined) {
          // Convert numeric parameters to numbers
          let value = config[key];
          if (key === 'radius' || key === 'n_points' || key === 'n_components') {
            value = Number(value);
          } else if (key === 'use_pca') {
            value = Boolean(value);
          }
          formData.append(key, value);
        }
      });

      console.log('Sending file for feature extraction...', formData);
      console.log('FormData entries:');
      for (let [key, value] of formData.entries()) {
        console.log(`${key}:`, value);
      }

      const response = await api.post('/extract-features', formData, {
        // Remove Content-Type header to let browser set it automatically with boundary
        timeout: 60000, // 60 second timeout for feature extraction
      });

      return response;
    } catch (err) {
      // Extract error message using utility function
      const errorMessage = extractErrorMessage(err, 'Feature extraction failed');
      
      // Always store only the error message string, never the error object
      setError(errorMessage);
      throw err;
    } finally {
      setIsProcessing(false);
    }
  }, []);

  const uploadImage = useCallback(async (file) => {
    setIsProcessing(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await api.post('/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      toast.success('Image uploaded successfully!');
      return response;
    } catch (err) {
      // Extract error message using utility function
      const errorMessage = extractErrorMessage(err, 'Image upload failed');
      
      // Always store only the error message string, never the error object
      setError(errorMessage);
      throw err;
    } finally {
      setIsProcessing(false);
    }
  }, []);

  return {
    predictWriter,
    extractFeatures,
    uploadImage,
    isProcessing,
    error,
  };
};

export const useResearchMode = () => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState(null);

  const analyzeParameters = useCallback(async (files, config) => {
    setIsAnalyzing(true);
    setError(null);

    try {
      const formData = new FormData();
      
      // Add all files
      files.forEach((file, index) => {
        formData.append(`files`, file);
      });
      
      // Add configuration parameters with proper number conversion
      formData.append('radius_values', JSON.stringify(config.radius_values.map(Number)));
      formData.append('n_points_values', JSON.stringify(config.n_points_values.map(Number)));
      formData.append('use_pca', Boolean(config.use_pca));
      formData.append('n_components', Number(config.n_components));

      console.log('Sending files for research analysis...', formData);
      console.log('FormData entries:');
      for (let [key, value] of formData.entries()) {
        console.log(`${key}:`, value);
      }

      const response = await api.post('/research-mode', formData, {
        // Remove Content-Type header to let browser set it automatically with boundary
        timeout: 120000, // 2 minute timeout for research mode
      });

      toast.success('Parameter analysis completed!');
      return response;
    } catch (err) {
      // Extract error message using utility function
      const errorMessage = extractErrorMessage(err, 'Analysis failed');
      
      // Always store only the error message string, never the error object
      setError(errorMessage);
      throw err;
    } finally {
      setIsAnalyzing(false);
    }
  }, []);

  return {
    analyzeParameters,
    isAnalyzing,
    error,
  };
};

export const useApi = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const healthCheck = useCallback(async () => {
    try {
      const response = await api.get('/health');
      return response;
    } catch (err) {
      // Extract error message using utility function
      const errorMessage = extractErrorMessage(err, 'Health check failed');
      
      // Always store only the error message string, never the error object
      setError(errorMessage);
      throw err;
    }
  }, []);

  return {
    healthCheck,
    loading,
    error,
  };
};
