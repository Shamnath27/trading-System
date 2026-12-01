import apiClient from './axios';

export const register = async (data) => {
  const response = await apiClient.post('/auth/register', data);
  return response.data;
};

export const login = async (data) => {
  const response = await apiClient.post('/auth/login', data);
  return response.data;
};

export const logout = async () => {
  try {
    const response = await apiClient.post('/auth/logout');
    return response.data;
  } catch (error) {
    // If backend fails, we still clean local state
    return { success: true };
  }
};

export const getMe = async () => {
  const response = await apiClient.get('/auth/me');
  return response.data;
};

export const changePassword = async (data) => {
  const response = await apiClient.put('/auth/password', data);
  return response.data;
};

export const refreshToken = async () => {
  const refreshToken = localStorage.getItem('atms_refresh_token');
  const response = await apiClient.post('/auth/refresh', { refreshToken });
  return response.data;
};
