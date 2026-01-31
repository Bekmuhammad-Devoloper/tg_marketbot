import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

// Main API instance for general endpoints
const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Webapp specific API
const webappApi = axios.create({
  baseURL: `${API_URL}/api/webapp`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add Telegram init data to requests
const addTelegramData = (config: any) => {
  const webApp = (window as any).Telegram?.WebApp;
  if (webApp?.initData) {
    config.headers['x-telegram-init-data'] = webApp.initData;
  }
  return config;
};

api.interceptors.request.use(addTelegramData);
webappApi.interceptors.request.use(addTelegramData);

export const apiService = {
  // Initialize webapp
  init: async () => {
    const response = await webappApi.get('/init');
    return response.data;
  },
  
  // Update language
  updateLanguage: async (telegramId: string, languageCode: string) => {
    const response = await webappApi.put('/user/language', { telegramId, languageCode });
    return response.data;
  },
  
  // Update payment method
  updatePaymentMethod: async (telegramId: string, paymentMethod: string) => {
    const response = await webappApi.put('/user/payment-method', { telegramId, paymentMethod });
    return response.data;
  },
  
  // Create order
  createOrder: async (data: {
    telegramId: string;
    type: 'stars' | 'premium';
    quantity: number;
    paymentMethod: string;
    recipientUsername?: string;
  }) => {
    const response = await webappApi.post('/orders', data);
    return response.data;
  },
  
  // Get user orders
  getOrders: async (telegramId: string, page: number = 1) => {
    const response = await webappApi.get(`/orders/${telegramId}?page=${page}`);
    return response.data;
  },
  
  // Get referral info
  getReferralInfo: async (telegramId: string) => {
    const response = await webappApi.get(`/referral/${telegramId}`);
    return response.data;
  },
};

export default api;
