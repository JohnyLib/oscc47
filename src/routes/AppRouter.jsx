import { Routes, Route, Navigate } from 'react-router-dom'
import { AppHome } from '../app/AppHome'
import { AdminDashboard } from '../admin/AdminDashboard'
import { LoginPage } from '../components/auth/LoginPage'
import { ProtectedRoute } from '../components/auth/ProtectedRoute'
import { CereriPage } from '../app/CereriPage'
import { ContestatiePage } from '../app/ContestatiePage'
import { RecursPage } from '../app/RecursPage'

export const AppRouter = () => {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AppHome />
          </ProtectedRoute>
        }
      />
      <Route
        path="/cereri"
        element={
          <ProtectedRoute>
            <CereriPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/contestatie"
        element={
          <ProtectedRoute>
            <ContestatiePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/recurs"
        element={
          <ProtectedRoute>
            <RecursPage />
          </ProtectedRoute>
        }
      />
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/admin"
        element={
          <ProtectedRoute requireAdmin>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
