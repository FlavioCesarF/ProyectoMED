import { useEffect, useState } from 'react'
import { MapPin, TrendingUp, Users, Calendar, Activity } from 'lucide-react'
import api from '../services/api'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, ComposedChart, Area, AreaChart } from 'recharts'

const SaludPoblacional = () => {
  const [stats, setStats] = useState(null)
  const [tendencias, setTendencias] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [statsRes, diagnosticosRes] = await Promise.all([
        api.get('/api/estadisticas'),
        api.get('/api/diagnosticos'),
      ])

      setStats(statsRes.data)
      calcularTendencias(diagnosticosRes.data)
    } catch (error) {
      console.error('Error al cargar datos:', error)
    } finally {
      setLoading(false)
    }
  }

  const calcularTendencias = (diagnosticos) => {
    // Agrupar por mes
    const porMes = {}
    diagnosticos.forEach(d => {
      const fecha = new Date(d.created_at)
      const mes = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}`
      if (!porMes[mes]) {
        porMes[mes] = { mes, total: 0, enfermedades: {} }
      }
      porMes[mes].total++
      porMes[mes].enfermedades[d.enfermedad_predicha] = 
        (porMes[mes].enfermedades[d.enfermedad_predicha] || 0) + 1
    })

    // Calcular tendencias
    const tendenciasData = Object.values(porMes)
      .sort((a, b) => a.mes.localeCompare(b.mes))
      .map(item => ({
        mes: item.mes,
        total: item.total,
        gripe: item.enfermedades['Gripe'] || 0,
        resfriado: item.enfermedades['Resfriado común'] || 0,
        faringitis: item.enfermedades['Faringitis'] || 0,
        otras: item.total - (item.enfermedades['Gripe'] || 0) - 
               (item.enfermedades['Resfriado común'] || 0) - 
               (item.enfermedades['Faringitis'] || 0)
      }))

    setTendencias(tendenciasData)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="animate-slide-in-right">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard de Salud Poblacional</h1>
        <p className="mt-2 text-gray-600">
          Análisis inteligente de tendencias y patrones de salud de la población
        </p>
      </div>

      {/* Tarjetas de resumen */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow-lg p-6 text-white hover-lift card-hover animate-scale-in">
          <Users className="h-8 w-8 mb-2 opacity-80" />
          <p className="text-sm opacity-90">Población Atendida</p>
          <p className="text-3xl font-bold">{stats?.total_pacientes || 0}</p>
        </div>
        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg shadow-lg p-6 text-white">
          <Activity className="h-8 w-8 mb-2 opacity-80" />
          <p className="text-sm opacity-90">Total Consultas</p>
          <p className="text-3xl font-bold">{stats?.total_diagnosticos || 0}</p>
        </div>
        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg shadow-lg p-6 text-white">
          <TrendingUp className="h-8 w-8 mb-2 opacity-80" />
          <p className="text-sm opacity-90">Tasa de Consulta</p>
          <p className="text-3xl font-bold">
            {stats?.total_pacientes > 0 
              ? ((stats.total_diagnosticos / stats.total_pacientes) * 100).toFixed(1)
              : 0}%
          </p>
        </div>
        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow-lg p-6 text-white">
          <Calendar className="h-8 w-8 mb-2 opacity-80" />
          <p className="text-sm opacity-90">Enfermedades Únicas</p>
          <p className="text-3xl font-bold">{stats?.enfermedades_mas_comunes?.length || 0}</p>
        </div>
      </div>

      {/* Gráfica de tendencias temporales */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
          <TrendingUp className="h-5 w-5 mr-2 text-primary-600" />
          Tendencias Temporales de Enfermedades
        </h2>
        <ResponsiveContainer width="100%" height={400}>
          <ComposedChart data={tendencias}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="mes" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Area type="monotone" dataKey="total" fill="#0ea5e9" fillOpacity={0.3} stroke="#0ea5e9" name="Total Consultas" />
            <Bar dataKey="gripe" fill="#ef4444" name="Gripe" />
            <Bar dataKey="resfriado" fill="#f59e0b" name="Resfriado" />
            <Bar dataKey="faringitis" fill="#10b981" name="Faringitis" />
            <Line type="monotone" dataKey="total" stroke="#0ea5e9" strokeWidth={2} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Mapa de calor de enfermedades */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
          <MapPin className="h-5 w-5 mr-2 text-primary-600" />
          Distribución de Enfermedades (Mapa de Calor)
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {stats?.enfermedades_mas_comunes?.map((enfermedad, idx) => {
            const intensidad = (enfermedad.cantidad / Math.max(...stats.enfermedades_mas_comunes.map(e => e.cantidad))) * 100
            const colorIntensity = Math.min(255, 100 + (intensidad * 1.55))
            return (
              <div
                key={idx}
                className="p-4 rounded-lg text-center"
                style={{
                  backgroundColor: `rgba(14, 165, 233, ${intensidad / 100})`,
                  color: intensidad > 50 ? 'white' : 'black'
                }}
              >
                <p className="font-bold text-sm">{enfermedad.enfermedad}</p>
                <p className="text-2xl font-bold mt-2">{enfermedad.cantidad}</p>
                <p className="text-xs mt-1">casos</p>
              </div>
            )
          })}
        </div>
      </div>

      {/* Análisis predictivo */}
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg shadow-lg p-6 border-2 border-purple-200">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Análisis Predictivo</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white p-4 rounded-lg">
            <h3 className="font-semibold text-gray-900 mb-2">Tendencia Actual</h3>
            {tendencias.length >= 2 && (
              <p className="text-sm text-gray-600">
                {tendencias[tendencias.length - 1].total > tendencias[tendencias.length - 2].total
                  ? '📈 Aumento en consultas detectado'
                  : '📉 Disminución en consultas'}
              </p>
            )}
          </div>
          <div className="bg-white p-4 rounded-lg">
            <h3 className="font-semibold text-gray-900 mb-2">Recomendación</h3>
            <p className="text-sm text-gray-600">
              Basado en las tendencias, se recomienda mantener protocolos de prevención activos
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SaludPoblacional

