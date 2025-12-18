import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

const Dashboard = () => {
  const { user, loading } = useAuth()

  // Mostrar loading mientras se verifica el usuario
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  // Redirigir según el rol del usuario
  if (user?.role === 'admin') {
    return <Navigate to="/dashboard-admin" replace />
  } else if (user?.role === 'medico') {
    return <Navigate to="/dashboard-medico" replace />
  } else if (user?.role === 'paciente') {
    return <Navigate to="/dashboard-paciente" replace />
  }

  // Si no hay usuario o rol desconocido, redirigir a login
  return <Navigate to="/login" replace />
}

export default Dashboard

