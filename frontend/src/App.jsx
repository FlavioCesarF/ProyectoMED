import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { ToastProvider } from './contexts/ToastContext'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import DashboardAdmin from './pages/DashboardAdmin'
import DashboardMedico from './pages/DashboardMedico'
import DashboardPaciente from './pages/DashboardPaciente'
import Pacientes from './pages/Pacientes'
import NuevoPaciente from './pages/NuevoPaciente'
import Diagnostico from './pages/Diagnostico'
import Historial from './pages/Historial'
import Estadisticas from './pages/Estadisticas'
import Usuarios from './pages/Usuarios'
import ChatbotMedico from './pages/ChatbotMedico'
import AnalisisRiesgo from './pages/AnalisisRiesgo'
import SaludPoblacional from './pages/SaludPoblacional'
import AlertasMedicas from './pages/AlertasMedicas'
import MiHistorial from './pages/MiHistorial'
import PrivateRoute from './components/PrivateRoute'
import Layout from './components/Layout'

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route
              path="/"
              element={
                <PrivateRoute>
                  <Layout />
                </PrivateRoute>
              }
            >
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="dashboard-admin" element={<DashboardAdmin />} />
              <Route path="dashboard-medico" element={<DashboardMedico />} />
              <Route path="dashboard-paciente" element={<DashboardPaciente />} />
              <Route path="pacientes" element={<Pacientes />} />
              <Route path="pacientes/nuevo" element={<NuevoPaciente />} />
              <Route path="diagnostico" element={<Diagnostico />} />
              <Route path="historial/:pacienteId" element={<Historial />} />
              <Route path="estadisticas" element={<Estadisticas />} />
              <Route path="usuarios" element={<Usuarios />} />
              <Route path="chatbot" element={<ChatbotMedico />} />
              <Route path="analisis-riesgo" element={<AnalisisRiesgo />} />
              <Route path="salud-poblacional" element={<SaludPoblacional />} />
              <Route path="alertas" element={<AlertasMedicas />} />
              <Route path="mi-historial" element={<MiHistorial />} />
            </Route>
          </Routes>
        </Router>
      </ToastProvider>
    </AuthProvider>
  )
}

export default App

