import { createContext, useContext } from 'react'
import { useAuth } from '../../hooks/useAuth'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const value = useAuth()
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuthContext = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuthContext must be used within AuthProvider')
  return ctx
}
