import { useEffect, useRef, useState, useCallback } from 'react'
import { io } from 'socket.io-client'
import useAuthStore from '../store/authStore'
import useMarketStore from '../store/marketStore'

export const useSocket = () => {
  const socketRef = useRef(null)
  const [isConnected, setIsConnected] = useState(false)
  const accessToken = useAuthStore((s) => s.accessToken)
  const updateQuote = useMarketStore((s) => s.updateQuote)
  const setStoreConnected = useMarketStore((s) => s.setIsConnected)

  useEffect(() => {
    // Only connect if we have an active session
    if (!accessToken) {
      if (socketRef.current) {
        socketRef.current.disconnect()
        socketRef.current = null
        setIsConnected(false)
        setStoreConnected(false)
      }
      return
    }

    const socket = io('/', {
      path: '/socket.io',
      auth: { token: accessToken },
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
      reconnectionDelay: 2000,
      autoConnect: true
    })

    socketRef.current = socket

    socket.on('connect', () => {
      setIsConnected(true)
      setStoreConnected(true)
    })

    socket.on('disconnect', () => {
      setIsConnected(false)
      setStoreConnected(false)
    })

    socket.on('connect_error', () => {
      setIsConnected(false)
      setStoreConnected(false)
    })

    socket.on('market_update', (data) => {
      if (data?.symbol && data?.price !== undefined) {
        updateQuote(data.symbol, data)
      }
    })

    socket.on('portfolio_update', (data) => {
      // Dispatched when an order fills or cash balance shifts
    })

    return () => {
      socket.disconnect()
      socketRef.current = null
      setIsConnected(false)
      setStoreConnected(false)
    }
  }, [accessToken, updateQuote, setStoreConnected])

  const subscribeToSymbol = useCallback((symbol) => {
    if (socketRef.current?.connected && symbol) {
      socketRef.current.emit('subscribe', { symbol: symbol.toUpperCase() })
    }
  }, [])

  const unsubscribeFromSymbol = useCallback((symbol) => {
    if (socketRef.current?.connected && symbol) {
      socketRef.current.emit('unsubscribe', { symbol: symbol.toUpperCase() })
    }
  }, [])

  return {
    isConnected,
    subscribeToSymbol,
    unsubscribeFromSymbol
  }
}

export default useSocket
