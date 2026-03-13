export const API_ENDPOINTS = {
  BASE: 'http://localhost:8000',
  HEALTH: '/health',
  UPLOAD: '/upload',
  EXTRACT_FEATURES: '/extract-features',
  PREDICT: '/predict',
  RESEARCH_MODE: '/research-mode',
};

export const LBP_DEFAULTS = {
  RADIUS: 1,
  N_POINTS: 8,
  RADIUS_RANGE: [1, 2, 3, 4, 5],
  POINTS_OPTIONS: [8, 16, 24],
};

export const PCA_DEFAULTS = {
  USE_PCA: true,
  N_COMPONENTS: 50,
  COMPONENTS_RANGE: [10, 20, 30, 40, 50, 60, 70, 80, 90, 100],
};

export const CHART_COLORS = {
  PRIMARY: '#3b82f6',
  SUCCESS: '#10b981',
  WARNING: '#f59e0b',
  ERROR: '#ef4444',
  INFO: '#8b5cf6',
};

export const ACCURACY_THRESHOLDS = {
  EXCELLENT: 0.9,
  GOOD: 0.8,
  FAIR: 0.7,
  POOR: 0.5,
};

export const CONFIDENCE_LEVELS = {
  VERY_HIGH: { min: 0.9, label: 'Very High', color: 'text-green-400' },
  HIGH: { min: 0.7, max: 0.9, label: 'High', color: 'text-yellow-400' },
  MEDIUM: { min: 0.5, max: 0.7, label: 'Medium', color: 'text-orange-400' },
  LOW: { max: 0.5, label: 'Low', color: 'text-red-400' },
};

export const FILE_TYPES = {
  IMAGES: {
    'image/jpeg': ['.jpg', '.jpeg'],
    'image/png': ['.png'],
    'image/gif': ['.gif'],
    'image/bmp': ['.bmp'],
    'image/tiff': ['.tiff'],
    'image/webp': ['.webp'],
  },
  MAX_SIZE: 10 * 1024 * 1024, // 10MB
};

export const ANIMATION_DURATIONS = {
  FAST: 0.2,
  NORMAL: 0.3,
  SLOW: 0.5,
  VERY_SLOW: 1.0,
};

export const TOAST_CONFIG = {
  DURATION: 4000,
  POSITION: 'top-right',
  STYLE: {
    background: 'rgba(31, 38, 135, 0.9)',
    backdropFilter: 'blur(12px)',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    color: '#fff',
    borderRadius: '12px',
  },
};
