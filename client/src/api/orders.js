import apiClient from './axios';

export const createPaperOrder = async (data) => {
  const response = await apiClient.post('/orders/paper', data);
  return response.data;
};

export const getPaperPositions = async () => {
  const response = await apiClient.get('/orders/paper/positions');
  return response.data;
};

export const getPaperOrders = async () => {
  const response = await apiClient.get('/orders/paper/history');
  return response.data;
};
