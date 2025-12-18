import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { 
  Users, 
  FileText, 
  UserCheck, 
  TrendingUp, 
  Activity,
  Stethoscope,
  Calendar,
  AlertCircle,
  Map,
  Bot
} from 'lucide-react'
import api from '../services/api'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

const DashboardAdmin = () => {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [recentDiagnosticos, setRecentDiagnosticos] = useState([])

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [statsRes, diagnosticosRes] = await Promise.all([
        api.get('/api/estadisticas'),
        api.get('/api/diagnosticos?limit=5'),
      ])
      setStats(statsRes.data)
      setRecentDiagnosticos(diagnosticosRes.data)
    } catch (error) {
      console.error('Error al cargar datos:', error)
      // Si hay error, establecer valores por defecto para que no se quede en loading
      setStats({
        total_pacientes: 0,
        total_diagnosticos: 0,
        total_usuarios: 0,
        enfermedades_mas_comunes: [],
        diagnosticos_por_mes: []
      })
      setRecentDiagnosticos([])
    } finally {
      setLoading(false)
    }
  }

  const COLORS = ['#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899']

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div>
          <div className="h-8 bg-gray-200 rounded w-64 mb-2 animate-pulse"></div>
          <div className="h-4 bg-gray-200 rounded w-96 animate-pulse"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white rounded-lg shadow-md p-6 animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
              <div className="h-8 bg-gray-200 rounded w-1/3"></div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="animate-slide-in-right">
        <h1 className="text-3xl font-bold text-gray-900">Panel de Administración</h1>
        <p className="mt-2 text-gray-600">Vista general del sistema y estadísticas</p>
      </div>

      {/* Tarjetas de resumen */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-500 hover-lift card-hover animate-scale-in">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Pacientes</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats?.total_pacientes || 0}</p>
            </div>
            <Users className="h-12 w-12 text-blue-500" />
          </div>
          <Link to="/pacientes" className="text-sm text-blue-600 hover:text-blue-700 mt-4 inline-block">
            Ver todos →
          </Link>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500 hover-lift card-hover animate-scale-in" style={{ animationDelay: '100ms' }}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Diagnósticos</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats?.total_diagnosticos || 0}</p>
            </div>
            <FileText className="h-12 w-12 text-green-500" />
          </div>
          <Link to="/diagnosticos" className="text-sm text-green-600 hover:text-green-700 mt-4 inline-block">
            Ver todos →
          </Link>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-purple-500 hover-lift card-hover animate-scale-in" style={{ animationDelay: '200ms' }}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Usuarios</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats?.total_usuarios || 0}</p>
            </div>
            <UserCheck className="h-12 w-12 text-purple-500" />
          </div>
          <Link to="/usuarios" className="text-sm text-purple-600 hover:text-purple-700 mt-4 inline-block">
            Gestionar →
          </Link>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-orange-500 hover-lift card-hover animate-scale-in" style={{ animationDelay: '300ms' }}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Enfermedades Únicas</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                {stats?.enfermedades_mas_comunes?.length || 0}
              </p>
            </div>
            <TrendingUp className="h-12 w-12 text-orange-500" />
          </div>
          <Link to="/estadisticas" className="text-sm text-orange-600 hover:text-orange-700 mt-4 inline-block">
            Ver estadísticas →
          </Link>
        </div>
      </div>

      {/* Gráficas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Enfermedades más comunes */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
            <Activity className="h-5 w-5 mr-2 text-primary-600" />
            Enfermedades Más Diagnosticadas
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={stats?.enfermedades_mas_comunes?.slice(0, 5) || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="enfermedad" 
                angle={-45} 
                textAnchor="end" 
                height={80}
                fontSize={12}
              />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="cantidad" fill="#0ea5e9" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Distribución de enfermedades */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
            <TrendingUp className="h-5 w-5 mr-2 text-primary-600" />
            Distribución de Enfermedades
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={stats?.enfermedades_mas_comunes?.slice(0, 6) || []}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ enfermedad, cantidad }) => `${enfermedad}: ${cantidad}`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="cantidad"
              >
                {(stats?.enfermedades_mas_comunes?.slice(0, 6) || []).map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Diagnósticos recientes */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900 flex items-center">
            <Calendar className="h-5 w-5 mr-2 text-primary-600" />
            Diagnósticos Recientes
          </h2>
          <Link to="/diagnosticos" className="text-sm text-primary-600 hover:text-primary-700">
            Ver todos →
          </Link>
        </div>
        {recentDiagnosticos.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <AlertCircle className="h-12 w-12 mx-auto mb-2 text-gray-400" />
            <p>No hay diagnósticos recientes</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fecha</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Enfermedad</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Probabilidad</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Paciente</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {recentDiagnosticos.map((diag) => (
                  <tr key={diag.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(diag.created_at).toLocaleDateString('es-ES')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {diag.enfermedad_predicha}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 py-1 text-xs font-semibold rounded-full bg-primary-100 text-primary-800">
                        {diag.probabilidad.toFixed(1)}%
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      ID: {diag.paciente_id}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Accesos rápidos */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Link
          to="/usuarios"
          className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-smooth border-2 border-transparent hover:border-primary-500 card-hover animate-scale-in"
        >
          <UserCheck className="h-8 w-8 text-primary-600 mb-3" />
          <h3 className="text-lg font-semibold text-gray-900">Gestionar Usuarios</h3>
          <p className="text-sm text-gray-600 mt-2">Administra usuarios del sistema</p>
        </Link>
        <Link
          to="/pacientes/nuevo"
          className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-smooth border-2 border-transparent hover:border-primary-500 card-hover animate-scale-in"
          style={{ animationDelay: '100ms' }}
        >
          <Users className="h-8 w-8 text-primary-600 mb-3" />
          <h3 className="text-lg font-semibold text-gray-900">Nuevo Paciente</h3>
          <p className="text-sm text-gray-600 mt-2">Registra un nuevo paciente</p>
        </Link>
        <Link
          to="/salud-poblacional"
          className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg shadow-md p-6 hover:shadow-lg transition-smooth text-white card-hover animate-scale-in hover-glow"
          style={{ animationDelay: '200ms' }}
        >
          <Map className="h-8 w-8 mb-3 opacity-90" />
          <h3 className="text-lg font-semibold">Salud Poblacional</h3>
          <p className="text-sm opacity-90 mt-2">Análisis de tendencias poblacionales</p>
        </Link>
        <Link
          to="/chatbot"
          className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow-md p-6 hover:shadow-lg transition-smooth text-white card-hover animate-scale-in hover-glow animate-float"
          style={{ animationDelay: '300ms' }}
        >
          <Bot className="h-8 w-8 mb-3 opacity-90" />
          <h3 className="text-lg font-semibold">Chatbot IA</h3>
          <p className="text-sm opacity-90 mt-2">Asistente médico virtual</p>
        </Link>
      </div>
    </div>
  )
}

export default DashboardAdmin

