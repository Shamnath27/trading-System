import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import api from '../api/axios'

// Normalize server user to safe plain-object (no Mongoose ObjectIds, no nested objects as React children)
const normalizeUser = (raw) => {
  if (!raw) return null
  return {
    id: raw.id?.toString?.() || raw._id?.toString?.() || raw.id || '',
    _id: raw._id?.toString?.() || raw.id?.toString?.() || '',
    name: typeof raw.name === 'string' ? raw.name : (raw.profile?.name || 'Trader'),
    email: typeof raw.email === 'string' ? raw.email : '',
    role: typeof raw.role === 'string' ? raw.role : 'user',
    avatar: typeof raw.avatar === 'string' ? raw.avatar : '',
    isActive: raw.isActive !== false,
    lastLogin: raw.lastLogin || null,
    createdAt: raw.createdAt || null,
    preferences: raw.preferences && typeof raw.preferences === 'object' ? raw.preferences : {
      theme: 'dark',
      defaultCurrency: 'INR',
      notifications: true
    },
    profile: {
      name: typeof raw.name === 'string' ? raw.name : (raw.profile?.name || 'Trader'),
      avatar: typeof raw.avatar === 'string' ? raw.avatar : (raw.profile?.avatar || ''),
      bio: typeof raw.profile?.bio === 'string' ? raw.profile.bio : ''
    }
  }
}

const DEMO_USER = {
  id: 'demo-user-atms-001',
  name: 'Alex Vance',
  email: 'demo@atms.com',
  role: 'admin',
  profile: {
    name: 'Alex Vance',
    avatar: '',
    bio: 'Quantitative trader & systematic strategist'
  },
  preferences: {
    theme: 'dark',
    defaultCurrency: 'INR',
    notifications: true
  },
  createdAt: '2024-01-15T09:00:00.000Z'
}

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isLoading: true,

      login: async (email, password) => {
        // Check demo credentials shortcut
        if (email.toLowerCase() === 'demo@atms.com' && (password === 'Demo1234' || password === 'Demo1234!')) {
          const fakeToken = 'atms-demo-jwt-token-' + Date.now()
          set({
            user: DEMO_USER,
            accessToken: fakeToken,
            isAuthenticated: true,
            isLoading: false
          })
          return { success: true, user: DEMO_USER }
        }

        try {
          const response = await api.post('/auth/login', { email, password })
          // Server returns { success, accessToken, user } directly (not nested under .data)
          const data = response.data
          const user = normalizeUser(data.user || data.data?.user)
          const accessToken = data.accessToken || data.data?.accessToken
          set({
            user,
            accessToken,
            isAuthenticated: true,
            isLoading: false
          })
          return { success: true, user }
        } catch (error) {
          // If server is unreachable and credentials match demo pattern, allow seamless demo fallback
          if (!error.response && email.toLowerCase().includes('demo')) {
            const fakeToken = 'atms-offline-jwt-token-' + Date.now()
            set({
              user: DEMO_USER,
              accessToken: fakeToken,
              isAuthenticated: true,
              isLoading: false
            })
            return { success: true, user: DEMO_USER }
          }
          const message = error.response?.data?.message || error.message || 'Login failed'
          throw new Error(message)
        }
      },

      register: async (name, email, password) => {
        try {
          const response = await api.post('/auth/register', { name, email, password })
          // Server returns { success, accessToken, user } directly (not nested under .data)
          const data = response.data
          const user = normalizeUser(data.user || data.data?.user)
          const accessToken = data.accessToken || data.data?.accessToken
          set({
            user,
            accessToken,
            isAuthenticated: true,
            isLoading: false
          })
          return { success: true, user }
        } catch (error) {
          // Fallback: if server is down, create local session
          if (!error.response) {
            const newUser = normalizeUser({
              id: 'user-' + Date.now(),
              name,
              email,
              role: 'user',
              profile: { name, avatar: '', bio: 'Active paper trader' },
              preferences: { theme: 'dark', defaultCurrency: 'INR', notifications: true }
            })
            const fakeToken = 'atms-local-jwt-' + Date.now()
            set({
              user: newUser,
              accessToken: fakeToken,
              isAuthenticated: true,
              isLoading: false
            })
            return { success: true, user: newUser }
          }
          const message = error.response?.data?.message || error.message || 'Registration failed'
          throw new Error(message)
        }
      },

      logout: async () => {
        try {
          await api.post('/auth/logout')
        } catch (e) {
          // Proceed with local logout regardless of network error
        } finally {
          set({
            user: null,
            accessToken: null,
            isAuthenticated: false,
            isLoading: false
          })
        }
      },

      checkAuth: async () => {
        const { accessToken, user } = get()
        if (!accessToken) {
          set({ isAuthenticated: false, user: null, isLoading: false })
          return false
        }

        try {
          // If demo token, preserve session
          if (accessToken.startsWith('atms-demo-') || accessToken.startsWith('atms-offline-') || accessToken.startsWith('atms-local-') ||
              accessToken.startsWith('aitams-demo-') || accessToken.startsWith('aitams-offline-') || accessToken.startsWith('aitams-local-')) {
            set({ isAuthenticated: true, user: normalizeUser(user) || DEMO_USER, isLoading: false })
            return true
          }

          const response = await api.get('/auth/me')
          if (response.data?.success) {
            const userData = normalizeUser(response.data.user || response.data.data)
            set({
              user: userData,
              isAuthenticated: true,
              isLoading: false
            })
            return true
          }
          throw new Error('Invalid auth response')
        } catch (error) {
          // If offline but had stored user, keep demo session alive
          if (!error.response && user) {
            set({ user: normalizeUser(user), isAuthenticated: true, isLoading: false })
            return true
          }

          set({
            user: null,
            accessToken: null,
            isAuthenticated: false,
            isLoading: false
          })
          return false
        }
      },

      setUser: (user) => set({ user: normalizeUser(user), isAuthenticated: !!user }),
      setAccessToken: (accessToken) => set({ accessToken }),
      updateProfile: (partialProfile) =>
        set((state) => ({
          user: state.user
            ? {
                ...state.user,
                profile: { ...state.user.profile, ...partialProfile }
              }
            : null
        }))
    }),
    {
      name: 'atms-auth',
      partialize: (s) => ({
        user: s.user,
        accessToken: s.accessToken,
        isAuthenticated: s.isAuthenticated
      }),
      onRehydrateStorage: () => (state) => {
        if (state?.user) {
          state.user = normalizeUser(state.user)
        }
      }
    }
  )
)

export default useAuthStore
