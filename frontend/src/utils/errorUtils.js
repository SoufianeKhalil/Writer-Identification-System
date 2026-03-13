// Utility functions for error handling and validation

/**
 * Checks if an object is an error object with the structure {type, loc, msg, input}
 * @param {*} obj - Object to check
 * @returns {boolean} - True if object is an error object
 */
export const isErrorObject = (obj) => {
  return obj && 
         typeof obj === 'object' && 
         (obj.type !== undefined || obj.loc !== undefined || obj.msg !== undefined || obj.input !== undefined);
};

/**
 * Safely converts any value to a string for rendering
 * @param {*} value - Value to convert
 * @param {string} defaultValue - Default value if conversion fails
 * @returns {string} - Safe string representation
 */
export const safeToString = (value, defaultValue = '') => {
  if (value === null || value === undefined) {
    return defaultValue;
  }
  
  if (typeof value === 'string') {
    return value;
  }
  
  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }
  
  // If it's an object, check if it's an error object
  if (isErrorObject(value)) {
    return defaultValue;
  }
  
  // For other objects, try to stringify but catch errors
  try {
    return JSON.stringify(value);
  } catch (e) {
    return defaultValue;
  }
};

/**
 * Validates API response data
 * @param {*} response - Response data to validate
 * @returns {boolean} - True if response is valid
 */
export const validateApiResponse = (response) => {
  return response && 
         typeof response === 'object' && 
         !isErrorObject(response);
};

/**
 * Creates a safe fallback for missing data
 * @param {*} value - Value to check
 * @param {*} fallback - Fallback value
 * @returns {*} - Safe value
 */
export const safeFallback = (value, fallback) => {
  if (value === null || value === undefined) {
    return fallback;
  }
  
  if (isErrorObject(value)) {
    return fallback;
  }
  
  return value;
};
