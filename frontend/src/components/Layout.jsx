import { Outlet, Link, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { 
  LayoutDashboard, 
  Users, 
  Stethoscope, 
  FileText, 
  BarChart3,
  LogOut,
  Menu,
  X,
  UserCheck,
  Shield,
  Bot,
  AlertTriangle,
  Map,
  Bell,
  History
} from 'lucide-react'
import { useState } from 'react'

const Layout = () => {
  const { user, logout } = useAuth()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // Navegación diferenciada por rol
  let navigation = []
  
  if (user?.role === 'admin') {
    navigation = [
      { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
      { name: 'Usuarios', href: '/usuarios', icon: UserCheck },
      { name: 'Pacientes', href: '/pacientes', icon: Users },
      { name: 'Diagnósticos', href: '/diagnostico', icon: Stethoscope },
      { name: 'Salud Poblacional', href: '/salud-poblacional', icon: Map },
      { name: 'Estadísticas', href: '/estadisticas', icon: BarChart3 },
      { name: 'Alertas Médicas', href: '/alertas', icon: Bell },
      { name: 'Chatbot IA', href: '/chatbot', icon: Bot },
    ]
  } else if (user?.role === 'medico') {
    navigation = [
      { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
      { name: 'Pacientes', href: '/pacientes', icon: Users },
      { name: 'Diagnóstico', href: '/diagnostico', icon: Stethoscope },
      { name: 'Análisis de Riesgo', href: '/analisis-riesgo', icon: AlertTriangle },
      { name: 'Chatbot IA', href: '/chatbot', icon: Bot },
    ]
  } else if (user?.role === 'paciente') {
    // Pacientes ven opciones enfocadas en su salud
    navigation = [
      { name: 'Mi Diagnóstico', href: '/dashboard', icon: Stethoscope },
      { name: 'Mi Historial', href: '/mi-historial', icon: History },
      { name: 'Análisis de Riesgo', href: '/analisis-riesgo', icon: AlertTriangle },
      { name: 'Chatbot Médico', href: '/chatbot', icon: Bot },
    ]
  }

  // Para pacientes, ocultar sidebar en móvil y hacerlo más simple
  const isPaciente = user?.role === 'paciente'

  const isActive = (path) => location.pathname === path

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar móvil - Oculto para pacientes */}
      {!isPaciente && (
      <div className={`fixed inset-0 z-40 lg:hidden ${sidebarOpen ? '' : 'hidden'}`}>
        <div className="fixed inset-0 bg-gray-600 bg-opacity-75" onClick={() => setSidebarOpen(false)}></div>
        <div className="fixed inset-y-0 left-0 w-64 bg-white shadow-xl">
          <div className="flex items-center justify-between p-4 border-b">
            <div>
              <h1 className="text-xl font-bold text-primary-600">Clínica San Miguel</h1>
              <p className="text-xs text-gray-500">© 2025 Flavio Cesar Flores Flores</p>
            </div>
            <button onClick={() => setSidebarOpen(false)} className="text-gray-500">
              <X size={24} />
            </button>
          </div>
          <nav className="mt-4">
            {navigation.map((item) => {
              const Icon = item.icon
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center px-4 py-3 text-sm font-medium ${
                    isActive(item.href)
                      ? 'bg-primary-50 text-primary-600 border-r-2 border-primary-600'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <Icon className="mr-3 h-5 w-5" />
                  {item.name}
                </Link>
              )
            })}
          </nav>
        </div>
      </div>
      )}

      {/* Sidebar desktop - Oculto para pacientes */}
      {!isPaciente && (
      <div className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0">
        <div className="flex flex-col flex-grow bg-white border-r border-gray-200 pt-5 pb-4 overflow-y-auto">
          <div className="flex items-center flex-shrink-0 px-4">
            <div>
              <h1 className="text-2xl font-bold text-primary-600">🏥 Clínica San Miguel</h1>
              <p className="text-xs text-gray-500 mt-1">© 2025 Flavio Cesar Flores Flores</p>
            </div>
          </div>
          <div className="mt-5 flex-grow flex flex-col">
            <nav className="flex-1 px-2 space-y-1">
              {navigation.map((item) => {
                const Icon = item.icon
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg ${
                      isActive(item.href)
                        ? 'bg-primary-50 text-primary-600'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <Icon className="mr-3 h-5 w-5" />
                    {item.name}
                  </Link>
                )
              })}
            </nav>
          </div>
        </div>
      </div>
      )}

      {/* Contenido principal */}
      <div className={isPaciente ? "flex flex-col flex-1" : "lg:pl-64 flex flex-col flex-1"}>
        {/* Header */}
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="flex items-center justify-between px-4 py-4">
            {!isPaciente && (
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden text-gray-500"
            >
              <Menu size={24} />
            </button>
            )}
            <div className="flex items-center space-x-4 ml-auto">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{user?.full_name}</p>
                <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
              </div>
              <button
                onClick={logout}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
                title="Cerrar sesión"
              >
                <LogOut size={20} />
              </button>
            </div>
          </div>
        </header>

        {/* Contenido */}
        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default Layout

