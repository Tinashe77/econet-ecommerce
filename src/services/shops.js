// src/services/shops.js
import config from '../config';

const API_URL = `${config.apiBaseUrl}${config.api.shops}`;

const handleResponse = async (response) => {
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || data.error || 'An error occurred');
  }

  return data;
};

// ============================================
// SHOPS
// ============================================

// Get all shops
// GET /admin/shops
export const getShops = async (token, params = {}) => {
  try {
    const query = new URLSearchParams(params).toString();
    const response = await fetch(`${API_URL}${query ? `?${query}` : ''}`, {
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

// Get shop by ID
// GET /admin/shops/:shopId
export const getShopById = async (token, shopId) => {
  try {
    const response = await fetch(`${API_URL}/${shopId}`, {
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

// Create new shop
// POST /admin/shops
export const createShop = async (token, shopData) => {
    try {
        const response = await fetch(`${API_URL}`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(shopData),
        });
        return await handleResponse(response);
    } catch (error) {
        return { success: false, message: error.message };
    }
};

// Update shop
// PUT /admin/shops/:shopId
export const updateShop = async (token, shopId, shopData) => {
    try {
        const response = await fetch(`${API_URL}/${shopId}`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(shopData),
        });
        return await handleResponse(response);
    } catch (error) {
        return { success: false, message: error.message };
    }
};

// Assign staff to shop
// POST /admin/shops/:shopId/staff
export const assignStaffToShop = async (token, shopId, staffData) => {
    try {
        const url = `${API_URL}/${shopId}/staff`;
        console.log('Assign staff URL:', url);
        console.log('Assign staff data:', staffData);

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(staffData),
        });
        return await handleResponse(response);
    } catch (error) {
        return { success: false, message: error.message };
    }
};

// Remove staff from shop
// DELETE /admin/shops/:shopId/staff/:userId
export const removeStaffFromShop = async (token, shopId, userId) => {
    try {
        const response = await fetch(`${API_URL}/${shopId}/staff/${userId}`, {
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

// Delete shop
// DELETE /admin/shops/:shopId
export const deleteShop = async (token, shopId) => {
    try {
        const response = await fetch(`${API_URL}/${shopId}`, {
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
