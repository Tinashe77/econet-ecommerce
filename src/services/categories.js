// src/services/categories.js
import config from '../config';

const API_URL = `${config.apiBaseUrl}${config.api.categories}`;

const handleResponse = async (response) => {
  try {
    const text = await response.text();
    const data = text ? JSON.parse(text) : {};

    if (!response.ok) {
      throw new Error(data.message || 'An error occurred');
    }

    return data;
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error('Invalid response from server');
    }
    throw error;
  }
};

// Protected endpoint - Get all categories (requires token)
export const getCategories = async (token, params = {}) => {
  try {
    const queryString = new URLSearchParams(params).toString();
    const response = await fetch(`${API_URL}${queryString ? `?${queryString}` : ''}`, {
      method: 'GET',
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

// Protected endpoint - Get single category by ID (requires token)
export const getCategoryById = async (token, id) => {
  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'GET',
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

// Public endpoint - Get category by slug with products
export const getCategoryBySlug = async (slug, params = {}) => {
  try {
    const queryString = new URLSearchParams(params).toString();
    const response = await fetch(`${API_URL}/slug/${slug}${queryString ? `?${queryString}` : ''}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    return await handleResponse(response);
  } catch (error) {
    return { success: false, message: error.message };
  }
};

// Public endpoint - Get category tree structure
export const getCategoryTree = async () => {
  try {
    const response = await fetch(`${API_URL}/tree`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    return await handleResponse(response);
  } catch (error) {
    return { success: false, message: error.message };
  }
};

// Protected endpoint - Create new category (Inventory Manager/Super Admin)
export const createCategory = async (token, categoryData) => {
  try {
    console.log('Creating category:', categoryData);
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(categoryData),
    });
    console.log('Create response status:', response.status);
    const result = await handleResponse(response);
    console.log('Create result:', result);
    return result;
  } catch (error) {
    console.error('Create category error:', error);
    return { success: false, message: error.message };
  }
};

// Protected endpoint - Update category (Inventory Manager/Super Admin)
export const updateCategory = async (token, id, categoryData) => {
  try {
    console.log('Updating category:', id, categoryData);
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(categoryData),
    });
    console.log('Update response status:', response.status);
    const result = await handleResponse(response);
    console.log('Update result:', result);
    return result;
  } catch (error) {
    console.error('Update category error:', error);
    return { success: false, message: error.message };
  }
};

// Protected endpoint - Delete category (Inventory Manager/Super Admin)
export const deleteCategory = async (token, id) => {
  try {
    const response = await fetch(`${API_URL}/${id}`, {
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
