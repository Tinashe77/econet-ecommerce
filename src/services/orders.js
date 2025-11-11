// src/services/orders.js
import config from '../config';

const API_BASE_URL = config.apiBaseUrl;
const API_URL = `${API_BASE_URL}/api/orders`;
const ADMIN_URL = `${API_BASE_URL}/api/admin/orders`;

// Valid order status values
export const ORDER_STATUSES = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  PROCESSING: 'processing',
  READY: 'ready',
  OUT_FOR_DELIVERY: 'out_for_delivery',
  DELIVERED: 'delivered',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  REFUNDED: 'refunded',
  PAYMENT_RECEIVED: 'payment_received', // Additional status
};

const handleResponse = async (response) => {
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'An error occurred');
  }

  return data;
};

// Public/User endpoints - Create order
export const createOrder = async (orderData, token = null) => {
  try {
    const headers = {
      'Content-Type': 'application/json',
    };
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    
    const response = await fetch(API_URL, {
      method: 'POST',
      headers,
      body: JSON.stringify(orderData),
    });
    return await handleResponse(response);
  } catch (error) {
    return { success: false, message: error.message };
  }
};

// User endpoints - Get user's orders
export const getUserOrders = async (token, params = {}) => {
  try {
    const queryString = new URLSearchParams(params).toString();
    const response = await fetch(`${ADMIN_URL}${queryString ? `?${queryString}` : ''}`, {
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

// Get single order - Use admin endpoint for order details
export const getOrderById = async (token, id) => {
  try {
    const response = await fetch(`${ADMIN_URL}/${id}`, {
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

// Track order (for guests)
export const trackOrder = async (orderNumber, email) => {
  try {
    const response = await fetch(`${API_URL}/track/${orderNumber}/${email}`, {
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

// Cancel order
export const cancelOrder = async (token, id) => {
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

// Admin endpoints - Get all orders with filters
export const getAdminOrders = async (token, params = {}) => {
  try {
    const queryString = new URLSearchParams(params).toString();
    const response = await fetch(`${ADMIN_URL}${queryString ? `?${queryString}` : ''}`, {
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

// Admin - Update order status
// PUT /api/admin/orders/:id/status
// Request body: { status: "processing", notes: "Order is being prepared" }
// Note: Field is "notes" (plural)
export const updateOrderStatus = async (token, id, statusData) => {
  try {
    const url = `${ADMIN_URL}/${id}/status`;
    console.log('====================================');
    console.log('UPDATING ORDER STATUS');
    console.log('====================================');
    console.log('Full URL:', url);
    console.log('Order ID:', id);
    console.log('Status Data:', JSON.stringify(statusData, null, 2));
    console.log('ADMIN_URL:', ADMIN_URL);
    console.log('API_BASE_URL:', API_BASE_URL);
    console.log('====================================');

    const response = await fetch(url, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(statusData),
    });

    console.log('Response Status:', response.status);
    console.log('Response Status Text:', response.statusText);
    console.log('Response Content-Type:', response.headers.get('content-type'));

    // Check if response is HTML (error page) instead of JSON
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('text/html')) {
      const htmlText = await response.text();
      console.error('ERROR: Received HTML instead of JSON');
      console.error('HTML Response (first 1000 chars):', htmlText.substring(0, 1000));
      throw new Error(`Endpoint not found or server error. URL: ${url}. Status: ${response.status}. The backend may not have this endpoint implemented yet.`);
    }

    // Try to parse response
    const responseData = await handleResponse(response);
    console.log('Success Response:', responseData);
    return responseData;
  } catch (error) {
    console.error('====================================');
    console.error('ORDER STATUS UPDATE ERROR');
    console.error('====================================');
    console.error('Error:', error);
    console.error('Error Message:', error.message);
    console.error('====================================');
    return { success: false, message: error.message };
  }
};

// Admin - Bulk update order status
// PUT /api/admin/orders/bulk/status
// Request body: { orderIds: ["id1", "id2"], status: "confirmed", notes: "Bulk update" }
export const bulkUpdateOrderStatus = async (token, bulkData) => {
  try {
    const url = `${ADMIN_URL}/bulk/status`;
    console.log('Bulk updating order status:', { url, bulkData });

    const response = await fetch(url, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(bulkData),
    });

    return await handleResponse(response);
  } catch (error) {
    console.error('Bulk update order status error:', error);
    return { success: false, message: error.message };
  }
};

// Admin - Assign order to staff
// PUT /api/admin/orders/:id/assign
// Request body: { userId: "507f1f77bcf86cd799439015" }
export const assignOrderToStaff = async (token, orderId, userId) => {
  try {
    const url = `${ADMIN_URL}/${orderId}/assign`;
    const response = await fetch(url, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ userId }),
    });
    return await handleResponse(response);
  } catch (error) {
    return { success: false, message: error.message };
  }
};

// Admin - Cancel order with refund
export const cancelOrderAdmin = async (token, orderId, cancelData) => {
  try {
    const url = `${ADMIN_URL}/${orderId}/cancel`;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(cancelData),
    });
    return await handleResponse(response);
  } catch (error) {
    return { success: false, message: error.message };
  }
};

// Admin - Export orders to CSV
export const exportOrders = async (token, params = {}) => {
  try {
    const queryString = new URLSearchParams(params).toString();
    const url = `${ADMIN_URL}/export${queryString ? `?${queryString}` : ''}`;

    console.log('Exporting orders from:', url);

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    console.log('Export response status:', response.status);
    console.log('Export response headers:', response.headers.get('content-type'));

    if (!response.ok) {
      // Try to get error message from response
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to export orders');
      }
      throw new Error(`Failed to export orders: ${response.status} ${response.statusText}`);
    }

    // Check if response is actually a CSV
    const contentType = response.headers.get('content-type');
    console.log('Content type:', contentType);

    // Download the CSV file
    const blob = await response.blob();
    console.log('Blob size:', blob.size, 'type:', blob.type);

    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = `orders_export_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(downloadUrl);

    return { success: true, message: 'Export completed successfully' };
  } catch (error) {
    console.error('Export error:', error);
    return { success: false, message: error.message };
  }
};
