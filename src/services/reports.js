// src/services/reports.js
import config from '../config';

const API_URL = `${config.apiBaseUrl}${config.api.reports}`;

const handleResponse = async (response) => {
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || data.error || 'An error occurred');
  }

  return data;
};

// ============================================
// REPORTS
// ============================================

// Get sales report
// GET /admin/reports/sales
export const getSalesReport = async (token, params = {}) => {
  try {
    const queryString = new URLSearchParams(params).toString();
    const url = `${API_URL}/sales${queryString ? `?${queryString}` : ''}`;

    console.log('Fetching sales report:', url);

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Get sales report error:', error);
    return { success: false, message: error.message };
  }
};

// Get payment report
// GET /admin/reports/payments
export const getPaymentReport = async (token, params = {}) => {
  try {
    const queryString = new URLSearchParams(params).toString();
    const url = `${API_URL}/payments${queryString ? `?${queryString}` : ''}`;

    console.log('Fetching payment report:', url);

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Get payment report error:', error);
    return { success: false, message: error.message };
  }
};

// Get inventory report
// GET /admin/reports/inventory
export const getInventoryReport = async (token, params = {}) => {
  try {
    const queryString = new URLSearchParams(params).toString();
    const url = `${API_URL}/inventory${queryString ? `?${queryString}` : ''}`;

    console.log('Fetching inventory report:', url);

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Get inventory report error:', error);
    return { success: false, message: error.message };
  }
};

// Get customer report
// GET /admin/reports/customers
export const getCustomerReport = async (token, params = {}) => {
  try {
    const queryString = new URLSearchParams(params).toString();
    const url = `${API_URL}/customers${queryString ? `?${queryString}` : ''}`;

    console.log('Fetching customer report:', url);

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Get customer report error:', error);
    return { success: false, message: error.message };
  }
};
