import api from './axios'

const FALLBACK_ALERTS = [
  {
    _id: 'alert-1',
    symbol: 'RELIANCE',
    condition: { type: 'price', operator: 'gt', value: 2780 },
    status: 'active',
    notificationMethod: 'push',
    createdAt: new Date().toISOString()
  },
  {
    _id: 'alert-2',
    symbol: 'INFY',
    condition: { type: 'rsi', operator: 'lt', value: 35 },
    status: 'active',
    notificationMethod: 'push',
    createdAt: new Date().toISOString()
  },
  {
    _id: 'alert-3',
    symbol: 'BTC',
    condition: { type: 'price', operator: 'gt', value: 70000 },
    status: 'triggered',
    notificationMethod: 'email',
    createdAt: new Date(Date.now() - 86400000).toISOString()
  }
]

export const getAlerts = async () => {
  try {
    const res = await api.get('/alerts')
    if (res.data?.success && res.data?.data) return res.data.data
  } catch (err) {
    // Fallback
  }
  return FALLBACK_ALERTS
}

export const createAlert = async (data) => {
  try {
    const res = await api.post('/alerts', data)
    if (res.data?.success) return res.data.data
  } catch (err) {
    // Fallback
  }
  return {
    _id: 'alert-' + Date.now(),
    ...data,
    status: 'active',
    createdAt: new Date().toISOString()
  }
}

export const deleteAlert = async (id) => {
  try {
    const res = await api.delete(`/alerts/${id}`)
    if (res.data?.success) return res.data
  } catch (err) {
    // Fallback
  }
  return { success: true }
}
