// src/config/index.js
// Central configuration file for environment variables

const isDev = import.meta.env.DEV; // Vite's built-in dev mode check
const appEnv = import.meta.env.VITE_APP_ENV || (isDev ? 'development' : 'production');

export const config = {
  // API URLs
  // In development, use empty string to utilize Vite's proxy (avoids CORS)
  // In production, use the full backend URL
  // TEMPORARY: Using full URL in dev to bypass proxy issues
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || 'https://econet-webstore-backend.onrender.com',
  localBackendUrl: import.meta.env.VITE_LOCAL_BACKEND_URL || 'http://localhost:3001',

  // App Environment
  appEnv,
  isDevelopment: appEnv === 'development',
  isProduction: appEnv === 'production',

  // Debug mode
  debug: import.meta.env.VITE_DEBUG === 'true' || isDev,

  // API Endpoints
  api: {
    auth: '/api/auth',
    admin: '/api/admin',
    products: '/api/products',
    categories: '/api/admin/categories',
    orders: '/api/admin/orders',
    users: '/api/admin/users',
    shops: '/api/admin/shops',
    inventory: '/api/admin/inventory',
    promotions: '/api/admin/promotions',
    returns: '/api/admin/returns',
    reports: '/api/admin/reports',
    media: '/api/admin/media',
    integrations: '/api/admin/integrations',
  },
};

export default config;
