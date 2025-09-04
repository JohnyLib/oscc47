import { Navigate, useLocation } from 'react-router-dom'
import { useAuthContext } from './AuthProvider'

export const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const { user, loading } = useAuthContext()
  const location = useLocation()
  const adminEmails = (import.meta.env.VITE_ADMIN_EMAILS || '').split(',').map((s) => s.trim()).filter(Boolean)
  const isAdmin = user?.app_metadata?.role === 'admin' || (user?.email && adminEmails.includes(user.email))

  if (loading) return null
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />
  if (requireAdmin && !isAdmin) return <Navigate to="/" replace />
  return children
}
