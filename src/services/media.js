// src/services/media.js
import config from '../config';

const API_BASE_URL = config.apiBaseUrl;
const LOCAL_BACKEND_URL = config.localBackendUrl;

const handleResponse = async (response) => {
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'An error occurred');
  }

  return data;
};

/**
 * Upload single image
 * @param {string} token - Authentication token
 * @param {File} file - Image file to upload
 * @returns {Promise<Object>} Upload result with image URL
 */
export const uploadImage = async (token, file) => {
  try {
    const formData = new FormData();
    formData.append('image', file);

    const response = await fetch(`${API_BASE_URL}/api/admin/media/upload`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    });

    const result = await handleResponse(response);

    // Transform response to return uploads array
    if (result.success && result.data && result.data.uploads) {
      return result;
    }

    return { success: false, message: 'Invalid response format' };
  } catch (error) {
    return { success: false, message: error.message };
  }
};

/**
 * Upload multiple images
 * @param {string} token - Authentication token
 * @param {File[]} files - Array of image files to upload
 * @returns {Promise<Object>} Upload results with image URLs
 */
export const uploadMultipleImages = async (token, files) => {
  try {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append('images', file);
    });

    const response = await fetch(`${API_BASE_URL}/api/admin/media/upload-multiple`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    });

    const result = await handleResponse(response);

    // Response format: { success: true, data: { uploads: [...] } }
    if (result.success && result.data && result.data.uploads) {
      return result;
    }

    return { success: false, message: 'Invalid response format' };
  } catch (error) {
    return { success: false, message: error.message };
  }
};

/**
 * Get all uploaded images from Cloudinary via local backend
 * @param {string} token - Authentication token (not used by local backend)
 * @param {Object} params - Query parameters (limit, next_cursor)
 * @returns {Promise<Object>} List of images from Cloudinary folder
 */
export const getImages = async (token, params = {}) => {
  try {
    console.log('Fetching images from Cloudinary via local backend...');

    // Use local backend to list Cloudinary images
    const queryString = new URLSearchParams(params).toString();
    const response = await fetch(`${LOCAL_BACKEND_URL}/api/admin/media/list${queryString ? `?${queryString}` : ''}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
    }

    const result = await response.json();

    if (result.success && result.data) {
      return {
        success: true,
        data: result.data,
      };
    }

    return result;
  } catch (error) {
    console.error('Get images error:', error);

    // Check if it's a connection error (local backend not running)
    if (error.message.includes('fetch') || error.message.includes('Failed to fetch')) {
      return {
        success: false,
        message: 'Local backend not running. Start it with: cd local-backend && npm start',
        requiresBackend: true,
        data: {
          images: [],
        },
      };
    }

    return {
      success: false,
      message: error.message,
      data: {
        images: [],
      },
    };
  }
};

/**
 * Delete image
 * @param {string} token - Authentication token
 * @param {string} publicId - Cloudinary public ID (will be URL-encoded)
 * @returns {Promise<Object>} Delete result
 */
export const deleteImage = async (token, publicId) => {
  try {
    // URL-encode the publicId since it may contain slashes
    const encodedPublicId = encodeURIComponent(publicId);

    const response = await fetch(`${API_BASE_URL}/api/admin/media/${encodedPublicId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    return await handleResponse(response);
  } catch (error) {
    return { success: false, message: error.message };
  }
};

/**
 * Upload image from URL via local backend (avoids CORS issues)
 * @param {string} token - Authentication token (not used by local backend)
 * @param {string} imageUrl - URL of image to upload
 * @returns {Promise<Object>} Upload result with new Cloudinary URL
 */
export const uploadImageFromUrl = async (token, imageUrl) => {
  try {
    console.log('Uploading image from URL via local backend:', imageUrl);

    // Use local backend first (for development)
    // Try local backend first, then fall back to production backend
    const backendUrl = LOCAL_BACKEND_URL;

    const response = await fetch(`${backendUrl}/api/admin/media/upload-from-url`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ url: imageUrl }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
    }

    const result = await response.json();

    // Check if the response has the expected structure
    if (result.success && result.data) {
      return {
        success: true,
        data: result.data,
      };
    }

    return result;
  } catch (error) {
    console.error('Upload from URL error:', error);

    // Check if it's a connection error (local backend not running)
    if (error.message.includes('fetch') || error.message.includes('Failed to fetch')) {
      return {
        success: false,
        message: 'Local backend not running. Start it with: cd local-backend && npm start',
        requiresBackend: true,
        details: error.message,
      };
    }

    return {
      success: false,
      message: error.message,
      requiresBackend: false,
    };
  }
};
