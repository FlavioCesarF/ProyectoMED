import { useEffect, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts'
import { TrendingUp, Users, FileText, UserCheck } from 'lucide-react'
import api from '../services/api'

const Estadisticas = () => {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const response = await api.get('/api/estadisticas')
      setStats(response.data)
    } catch (error) {
      console.error('Error al cargar estadísticas:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (!stats) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">No se pudieron cargar las estadísticas</p>
      </div>
    )
  }

  return (
    <div className="animate-fade-in">
      <div className="mb-6 animate-slide-in-right">
        <h1 className="text-3xl font-bold text-gray-900">Estadísticas del Sistema</h1>
        <p className="mt-2 text-gray-600">Resumen general de la clínica</p>
      </div>

      {/* Tarjetas de resumen */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Pacientes</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.total_pacientes}</p>
            </div>
            <Users className="h-12 w-12 text-blue-500" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 hover-lift card-hover animate-scale-in" style={{ animationDelay: '100ms' }}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Diagnósticos</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.total_diagnosticos}</p>
            </div>
            <FileText className="h-12 w-12 text-green-500" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 hover-lift card-hover animate-scale-in" style={{ animationDelay: '200ms' }}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Usuarios</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.total_usuarios}</p>
            </div>
            <UserCheck className="h-12 w-12 text-purple-500" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 hover-lift card-hover animate-scale-in" style={{ animationDelay: '300ms' }}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Enfermedades Únicas</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                {stats.enfermedades_mas_comunes.length}
              </p>
            </div>
            <TrendingUp className="h-12 w-12 text-orange-500" />
          </div>
        </div>
      </div>

      {/* Gráfica de enfermedades más comunes */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <h2 className="text-xl font-bold text-gray-900 mb-4">
          Enfermedades Más Diagnosticadas
        </h2>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={stats.enfermedades_mas_comunes}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="enfermedad"
              angle={-45}
              textAnchor="end"
              height={100}
            />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="cantidad" fill="#0ea5e9" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Gráfica de diagnósticos por mes */}
      {stats.diagnosticos_por_mes.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Diagnósticos por Mes (Últimos 6 meses)
          </h2>
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={stats.diagnosticos_por_mes}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="mes" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="cantidad"
                stroke="#0ea5e9"
                strokeWidth={2}
                name="Diagnósticos"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}

export default Estadisticas

