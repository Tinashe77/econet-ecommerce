// src/services/inventory.js
import config from '../config';

const API_URL = `${config.apiBaseUrl}${config.api.inventory}`;

const handleResponse = async (response) => {
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || data.error || 'An error occurred');
  }

  return data;
};

// ============================================
// INVENTORY MANAGEMENT
// ============================================

// Get inventory overview
// GET /admin/inventory
export const getInventoryOverview = async (token, params = {}) => {
  try {
    const queryString = new URLSearchParams(params).toString();
    const url = `${API_URL}${queryString ? `?${queryString}` : ''}`;

    console.log('Fetching inventory overview:', url);

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Get inventory overview error:', error);
    return { success: false, message: error.message };
  }
};

// Adjust stock for a product
// POST /admin/inventory/:productId/adjust
export const adjustStock = async (token, productId, adjustmentData) => {
  try {
    const url = `${API_URL}/${productId}/adjust`;
    console.log('Adjusting stock:', { productId, url, data: adjustmentData });

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(adjustmentData),
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Adjust stock error:', error);
    return { success: false, message: error.message };
  }
};

// Transfer stock between shops
// POST /admin/inventory/transfer
export const transferStock = async (token, transferData) => {
  try {
    const url = `${API_URL}/transfer`;
    console.log('Transferring stock:', { url, data: transferData });

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(transferData),
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Transfer stock error:', error);
    return { success: false, message: error.message };
  }
};

// Get stock movement history for a product
// GET /admin/inventory/:productId/movements
export const getStockMovements = async (token, productId, params = {}) => {
  try {
    const queryString = new URLSearchParams(params).toString();
    const url = `${API_URL}/${productId}/movements${queryString ? `?${queryString}` : ''}`;

    console.log('Fetching stock movements:', url);

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Get stock movements error:', error);
    return { success: false, message: error.message };
  }
};

// ============================================
// SHOP-SPECIFIC INVENTORY OPERATIONS
// ============================================

// Get inventory for a specific shop
// GET /admin/inventory/:shopId
export const getShopInventory = async (token, shopId, params = {}) => {
  try {
    const queryString = new URLSearchParams(params).toString();
    const url = `${API_URL}/${shopId}${queryString ? `?${queryString}` : ''}`;

    console.log('Fetching shop inventory:', url);

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Get shop inventory error:', error);
    return { success: false, message: error.message };
  }
};

// Get low stock alerts for a shop
// GET /admin/inventory/:shopId/alerts
export const getLowStockAlerts = async (token, shopId) => {
  try {
    const url = `${API_URL}/${shopId}/alerts`;
    console.log('Fetching low stock alerts:', url);

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Get low stock alerts error:', error);
    return { success: false, message: error.message };
  }
};

// Add stock to a shop (legacy method)
// POST /admin/inventory/:shopId/add
export const addStock = async (token, shopId, stockData) => {
  try {
    const url = `${API_URL}/${shopId}/add`;
    console.log('Adding stock:', { shopId, url, data: stockData });

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(stockData),
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Add stock error:', error);
    return { success: false, message: error.message };
  }
};

// Remove stock from a shop (legacy method)
// POST /admin/inventory/:shopId/remove
export const removeStock = async (token, shopId, stockData) => {
  try {
    const url = `${API_URL}/${shopId}/remove`;
    console.log('Removing stock:', { shopId, url, data: stockData });

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(stockData),
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Remove stock error:', error);
    return { success: false, message: error.message };
  }
};

// Get shop-specific movement history
// GET /admin/inventory/:shopId/movements
export const getShopMovements = async (token, shopId, params = {}) => {
  try {
    const queryString = new URLSearchParams(params).toString();
    const url = `${API_URL}/${shopId}/movements${queryString ? `?${queryString}` : ''}`;

    console.log('Fetching shop movements:', url);

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Get shop movements error:', error);
    return { success: false, message: error.message };
  }
};
