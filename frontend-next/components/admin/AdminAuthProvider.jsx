'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import {
  adminApi,
  clearAuth,
  getStoredUser,
  getToken,
  setStoredUser,
  setToken
} from '@/lib/admin'

const AdminAuthContext = createContext(null)

export function AdminAuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setTokenState] = useState(null)
  const [ready, setReady] = useState(false)

  // Hydrate from localStorage after mount (localStorage is unavailable on SSR).
  useEffect(() => {
    setTokenState(getToken())
    setUser(getStoredUser())
    setReady(true)
  }, [])

  const login = useCallback(async (username, password) => {
    const result = await adminApi.login(username, password)
    const { token: newToken, user: newUser } = result.data
    setToken(newToken)
    setStoredUser(newUser)
    setTokenState(newToken)
    setUser(newUser)
    return newUser
  }, [])

  const logout = useCallback(() => {
    // Best-effort server logout; ignore failures (token is stateless).
    adminApi.logout().catch(() => {})
    clearAuth()
    setTokenState(null)
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({ user, token, ready, isAuthenticated: Boolean(token), login, logout }),
    [user, token, ready, login, logout]
  )

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext)
  if (!context) {
    throw new Error('useAdminAuth must be used within an AdminAuthProvider')
  }
  return context
}
