import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: '/api',
  timeout: 30000, // 30 seconds timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log(`Making ${config.method?.toUpperCase()} request to ${config.url}`);
    return config;
  },
  (error) => {
    console.error('Request error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    console.log(`Response received from ${response.config.url}:`, response.status);
    return response;
  },
  (error) => {
    console.error('Response error:', error);
    
    if (error.response) {
      // Server responded with error status
      const message = error.response.data?.message || 'Server error occurred';
      return Promise.reject(new Error(message));
    } else if (error.request) {
      // Request was made but no response received
      return Promise.reject(new Error('Network error - please check your connection'));
    } else {
      // Something else happened
      return Promise.reject(new Error(error.message || 'An unexpected error occurred'));
    }
  }
);

/**
 * Upload a file to the server
 * @param {FormData} formData - Form data containing file and metadata
 * @returns {Promise<Object>} Upload response
 */
export const uploadFile = async (formData) => {
  try {
    const response = await api.post('/upload/file', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Upload text content directly
 * @param {Object} data - Text content and metadata
 * @returns {Promise<Object>} Upload response
 */
export const uploadText = async (data) => {
  try {
    const response = await api.post('/upload/text', data);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Get submission by ID
 * @param {string} id - Submission ID
 * @returns {Promise<Object>} Submission data
 */
export const getSubmission = async (id) => {
  try {
    const response = await api.get(`/upload/submission/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Get all submissions with pagination
 * @param {Object} params - Query parameters
 * @returns {Promise<Object>} Submissions list
 */
export const getSubmissions = async (params = {}) => {
  try {
    const response = await api.get('/upload/submissions', { params });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Check for plagiarism
 * @param {Object} data - Check parameters
 * @returns {Promise<Object>} Plagiarism report
 */
export const checkPlagiarism = async (data) => {
  try {
    const response = await api.post('/check/plagiarism', data);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Get submission status by ID
 * @param {string} id - Submission ID
 * @returns {Promise<Object>} Submission status
 */
export const getSubmissionStatus = async (id) => {
  try {
    const response = await api.get(`/check/status/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Get plagiarism report by ID
 * @param {string} id - Submission ID
 * @returns {Promise<Object>} Report data
 */
export const getReport = async (id) => {
  try {
    const response = await api.get(`/check/report/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Get all reports with pagination
 * @param {Object} params - Query parameters
 * @returns {Promise<Object>} Reports list
 */
export const getReports = async (params = {}) => {
  try {
    const response = await api.get('/check/reports', { params });
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Health check endpoint
 * @returns {Promise<Object>} Health status
 */
export const healthCheck = async () => {
  try {
    const response = await api.get('/health');
    return response.data;
  } catch (error) {
    throw error;
  }
};

export default api;
