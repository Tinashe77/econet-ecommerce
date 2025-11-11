// src/services/delivery.js
import config from '../config';

const API_URL = `${config.apiBaseUrl}/api/admin/orders`;

const handleResponse = async (response) => {
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || data.error || 'An error occurred');
  }

  return data;
};

// ============================================
// VAYA DELIVERY MANAGEMENT
// ============================================

// Get delivery status for a specific order
// GET /api/admin/orders/:orderId/delivery-status
export const getDeliveryStatus = async (token, orderId) => {
  try {
    const url = `${API_URL}/${orderId}/delivery-status`;
    console.log('Fetching delivery status:', url);

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Get delivery status error:', error);
    return { success: false, message: error.message };
  }
};

// Request Vaya delivery for an order
// POST /api/admin/orders/:orderId/request-delivery
// Prerequisites: Order must have fulfillmentType: 'delivery', vayaCostRequestId, and completed payment
export const requestDelivery = async (token, orderId) => {
  try {
    const url = `${API_URL}/${orderId}/request-delivery`;
    console.log('Requesting Vaya delivery:', url);

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Request delivery error:', error);
    return { success: false, message: error.message };
  }
};

// Refresh all delivery statuses
// GET /admin/orders/deliveries/refresh-all
export const refreshAllDeliveries = async (token) => {
  try {
    const url = `${API_URL}/deliveries/refresh-all`;
    console.log('Refreshing all deliveries:', url);

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Refresh all deliveries error:', error);
    return { success: false, message: error.message };
  }
};

// Get all delivery orders with pagination
// GET /admin/orders/deliveries/all
export const getDeliveryOrders = async (token, params = {}) => {
  try {
    const queryString = new URLSearchParams(params).toString();
    const url = `${API_URL}/deliveries/all${queryString ? `?${queryString}` : ''}`;

    console.log('Fetching delivery orders:', url);

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Get delivery orders error:', error);
    return { success: false, message: error.message };
  }
};
