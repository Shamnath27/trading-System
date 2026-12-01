import axios from 'axios'
import useAuthStore from '../store/authStore'

const api = axios.create({
  // In production (Vercel), VITE_API_BASE_URL points to Render server
  // In dev, Vite proxy handles /api → localhost:5000
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Request Interceptor: Attach Authorization Bearer token
api.interceptors.request.use(
  (config) => {
    try {
      const state = useAuthStore.getState?.()
      const token = state?.accessToken
      if (token && !config.headers.Authorization) {
        config.headers.Authorization = `Bearer ${token}`
      }
    } catch (e) {
      // Store not ready or in SSR
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response Interceptor: Handle 401 & Token Refresh
let isRefreshing = false
let refreshSubscribers = []

const subscribeTokenRefresh = (cb) => {
  refreshSubscribers.push(cb)
}

const onRefreshed = (token) => {
  refreshSubscribers.forEach((cb) => cb(token))
  refreshSubscribers = []
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    if (error.response?.status === 401 && !originalRequest?._retry) {
      if (originalRequest.url?.includes('/auth/login') || originalRequest.url?.includes('/auth/register') || originalRequest.url?.includes('/auth/refresh')) {
        return Promise.reject(error)
      }

      if (isRefreshing) {
        return new Promise((resolve) => {
          subscribeTokenRefresh((newToken) => {
            originalRequest.headers.Authorization = `Bearer ${newToken}`
            resolve(api(originalRequest))
          })
        })
      }

      originalRequest._retry = true
      isRefreshing = true

      try {
        const base = import.meta.env.VITE_API_BASE_URL || '/api/v1'
        const response = await axios.post(`${base}/auth/refresh`, {}, { withCredentials: true })
        const newAccessToken = response.data?.accessToken || response.data?.data?.accessToken

        if (newAccessToken) {
          useAuthStore.getState().setAccessToken?.(newAccessToken)
          api.defaults.headers.common.Authorization = `Bearer ${newAccessToken}`
          onRefreshed(newAccessToken)
          isRefreshing = false
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`
          return api(originalRequest)
        }
        throw new Error('No access token returned')
      } catch (refreshErr) {
        isRefreshing = false
        refreshSubscribers = []
        useAuthStore.getState().logout?.()
        return Promise.reject(refreshErr)
      }
    }

    return Promise.reject(error)
  }
)

export default api
