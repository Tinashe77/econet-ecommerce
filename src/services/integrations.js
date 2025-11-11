// src/services/integrations.js
import config from '../config';

const API_URL = `${config.apiBaseUrl}${config.api.integrations}`;

const handleResponse = async (response) => {
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || data.error || 'An error occurred');
  }

  return data;
};

// ============================================
// INTEGRATION MONITORING
// ============================================

// Get failed integrations dashboard
// GET /admin/integrations/failed
export const getFailedIntegrations = async (token, params = {}) => {
  try {
    const queryString = new URLSearchParams(params).toString();
    const url = `${API_URL}/failed${queryString ? `?${queryString}` : ''}`;

    console.log('Fetching failed integrations:', url);

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Get failed integrations error:', error);
    return { success: false, message: error.message };
  }
};

// Get integration statistics
// GET /admin/integrations/stats
export const getIntegrationStats = async (token, params = {}) => {
  try {
    const queryString = new URLSearchParams(params).toString();
    const url = `${API_URL}/stats${queryString ? `?${queryString}` : ''}`;

    console.log('Fetching integration stats:', url);

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Get integration stats error:', error);
    return { success: false, message: error.message };
  }
};

// Retry ZIMRA fiscalization
// POST /admin/integrations/retry/zimra/:orderId
export const retryZimraFiscalization = async (token, orderId) => {
  try {
    const url = `${API_URL}/retry/zimra/${orderId}`;
    console.log('Retrying ZIMRA fiscalization:', { orderId, url });

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Retry ZIMRA error:', error);
    return { success: false, message: error.message };
  }
};

// Retry ERP synchronization
// POST /admin/integrations/retry/erp/:orderId
export const retryErpSync = async (token, orderId) => {
  try {
    const url = `${API_URL}/retry/erp/${orderId}`;
    console.log('Retrying ERP sync:', { orderId, url });

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Retry ERP error:', error);
    return { success: false, message: error.message };
  }
};

// Retry VAYA delivery request
// POST /admin/integrations/retry/vaya/:orderId
export const retryVayaDelivery = async (token, orderId) => {
  try {
    const url = `${API_URL}/retry/vaya/${orderId}`;
    console.log('Retrying VAYA delivery:', { orderId, url });

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Retry VAYA error:', error);
    return { success: false, message: error.message };
  }
};

// Retry complete payment flow
// POST /admin/integrations/retry/flow/:orderId
export const retryPaymentFlow = async (token, orderId, steps) => {
  try {
    const url = `${API_URL}/retry/flow/${orderId}`;
    console.log('Retrying payment flow:', { orderId, url, steps });

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ steps }),
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Retry payment flow error:', error);
    return { success: false, message: error.message };
  }
};

// Retry return ZIMRA credit note
// POST /admin/integrations/retry/return/zimra/:returnId
export const retryReturnZimra = async (token, returnId) => {
  try {
    const url = `${API_URL}/retry/return/zimra/${returnId}`;
    console.log('Retrying return ZIMRA credit note:', { returnId, url });

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Retry return ZIMRA error:', error);
    return { success: false, message: error.message };
  }
};

// Retry return ERP reversal
// POST /admin/integrations/retry/return/erp/:returnId
export const retryReturnErp = async (token, returnId) => {
  try {
    const url = `${API_URL}/retry/return/erp/${returnId}`;
    console.log('Retrying return ERP reversal:', { returnId, url });

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Retry return ERP error:', error);
    return { success: false, message: error.message };
  }
};
