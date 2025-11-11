// src/services/returns.js
import config from '../config';

const API_URL = `${config.apiBaseUrl}${config.api.returns}`;

const handleResponse = async (response) => {
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || data.error || 'An error occurred');
  }

  return data;
};

// ============================================
// RETURNS MANAGEMENT
// ============================================

// Get all returns
// GET /admin/returns
export const getReturns = async (token, params = {}) => {
  try {
    const queryString = new URLSearchParams(params).toString();
    const url = `${API_URL}${queryString ? `?${queryString}` : ''}`;

    console.log('Fetching returns:', url);

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Get returns error:', error);
    return { success: false, message: error.message };
  }
};

// Get return details
// GET /admin/returns/:returnId
export const getReturnById = async (token, returnId) => {
  try {
    const url = `${API_URL}/${returnId}`;
    console.log('Fetching return:', url);

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Get return by ID error:', error);
    return { success: false, message: error.message };
  }
};

// Approve return
// POST /admin/returns/:returnId/approve
export const approveReturn = async (token, returnId, data) => {
  try {
    const url = `${API_URL}/${returnId}/approve`;
    console.log('Approving return:', { returnId, url, data });

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Approve return error:', error);
    return { success: false, message: error.message };
  }
};

// Reject return
// POST /admin/returns/:returnId/reject
export const rejectReturn = async (token, returnId, data) => {
  try {
    const url = `${API_URL}/${returnId}/reject`;
    console.log('Rejecting return:', { returnId, url, data });

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Reject return error:', error);
    return { success: false, message: error.message };
  }
};

// Mark return as received
// POST /admin/returns/:returnId/receive
export const receiveReturn = async (token, returnId, data) => {
  try {
    const url = `${API_URL}/${returnId}/receive`;
    console.log('Receiving return:', { returnId, url, data });

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Receive return error:', error);
    return { success: false, message: error.message };
  }
};

// Complete return inspection
// POST /admin/returns/:returnId/inspect
export const inspectReturn = async (token, returnId, data) => {
  try {
    const url = `${API_URL}/${returnId}/inspect`;
    console.log('Inspecting return:', { returnId, url, data });

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Inspect return error:', error);
    return { success: false, message: error.message };
  }
};

// Process refund
// POST /admin/returns/:returnId/refund
export const processRefund = async (token, returnId, data) => {
  try {
    const url = `${API_URL}/${returnId}/refund`;
    console.log('Processing refund:', { returnId, url, data });

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Process refund error:', error);
    return { success: false, message: error.message };
  }
};
