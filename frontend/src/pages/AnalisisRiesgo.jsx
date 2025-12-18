import { useState, useEffect } from 'react'
import { AlertTriangle, TrendingUp, Shield, Activity, Heart, Brain } from 'lucide-react'
import api from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts'

const AnalisisRiesgo = () => {
  const { user } = useAuth()
  const [diagnosticos, setDiagnosticos] = useState([])
  const [analisis, setAnalisis] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const response = await api.get('/api/diagnosticos')
      const userDiagnosticos = user?.role === 'paciente' 
        ? response.data.filter(d => d.paciente_id === user.id)
        : response.data

      setDiagnosticos(userDiagnosticos)
      calcularAnalisisRiesgo(userDiagnosticos)
    } catch (error) {
      console.error('Error al cargar datos:', error)
    } finally {
      setLoading(false)
    }
  }

  const calcularAnalisisRiesgo = (diags) => {
    if (diags.length === 0) {
      setAnalisis({
        riesgoGeneral: 'Bajo',
        score: 20,
        factores: [],
        recomendaciones: 'No hay suficiente historial para calcular el riesgo. Continúa monitoreando tu salud.'
      })
      return
    }

    // Análisis de patrones
    const enfermedades = diags.map(d => d.enfermedad_predicha)
    const frecuencias = {}
    enfermedades.forEach(e => {
      frecuencias[e] = (frecuencias[e] || 0) + 1
    })

    // Calcular riesgo basado en:
    // 1. Frecuencia de diagnósticos
    // 2. Tipos de enfermedades
    // 3. Tendencias temporales

    const enfermedadesCronicas = ['Gastritis', 'Migraña', 'Dermatitis']
    const enfermedadesAgudas = ['Gripe', 'Resfriado común', 'Faringitis']
    
    let score = 30 // Base
    const factores = []

    // Factor: Frecuencia
    if (diags.length > 5) {
      score += 20
      factores.push({ tipo: 'Frecuencia', descripcion: 'Múltiples consultas recientes', riesgo: 'Moderado' })
    }

    // Factor: Enfermedades crónicas
    const tieneCronicas = enfermedades.some(e => enfermedadesCronicas.includes(e))
    if (tieneCronicas) {
      score += 25
      factores.push({ tipo: 'Cronicidad', descripcion: 'Historial de enfermedades crónicas', riesgo: 'Alto' })
    }

    // Factor: Patrones repetitivos
    const enfermedadesRepetidas = Object.values(frecuencias).filter(f => f > 2)
    if (enfermedadesRepetidas.length > 0) {
      score += 15
      factores.push({ tipo: 'Patrón', descripcion: 'Enfermedades recurrentes detectadas', riesgo: 'Moderado' })
    }

    // Factor: Tendencias temporales (últimos 30 días)
    const ultimos30Dias = diags.filter(d => {
      const fecha = new Date(d.created_at)
      const ahora = new Date()
      const diff = ahora - fecha
      return diff < 30 * 24 * 60 * 60 * 1000
    })
    if (ultimos30Dias.length > 3) {
      score += 20
      factores.push({ tipo: 'Temporal', descripcion: 'Aumento de consultas en último mes', riesgo: 'Alto' })
    }

    // Determinar nivel de riesgo
    let riesgoGeneral = 'Bajo'
    if (score >= 70) riesgoGeneral = 'Alto'
    else if (score >= 50) riesgoGeneral = 'Moderado'

    // Recomendaciones personalizadas
    let recomendaciones = ''
    if (riesgoGeneral === 'Alto') {
      recomendaciones = 'Se recomienda una consulta médica presencial urgente. Considera realizar exámenes preventivos y seguir un plan de seguimiento médico regular.'
    } else if (riesgoGeneral === 'Moderado') {
      recomendaciones = 'Se sugiere monitoreo regular de síntomas y consultas preventivas. Mantén un estilo de vida saludable y sigue las recomendaciones médicas.'
    } else {
      recomendaciones = 'Tu perfil de riesgo es bajo. Continúa con hábitos saludables y consulta cuando sea necesario.'
    }

    setAnalisis({
      riesgoGeneral,
      score: Math.min(score, 100),
      factores,
      recomendaciones,
      estadisticas: {
        totalDiagnosticos: diags.length,
        enfermedadesUnicas: Object.keys(frecuencias).length,
        masComun: Object.keys(frecuencias).reduce((a, b) => frecuencias[a] > frecuencias[b] ? a : b, ''),
        frecuenciaMasComun: Math.max(...Object.values(frecuencias))
      }
    })
  }

  const getRiesgoColor = (riesgo) => {
    switch (riesgo) {
      case 'Alto': return 'text-red-600 bg-red-50 border-red-200'
      case 'Moderado': return 'text-yellow-600 bg-yellow-50 border-yellow-200'
      default: return 'text-green-600 bg-green-50 border-green-200'
    }
  }

  const getRiesgoIcon = (riesgo) => {
    switch (riesgo) {
      case 'Alto': return <AlertTriangle className="h-6 w-6" />
      case 'Moderado': return <TrendingUp className="h-6 w-6" />
      default: return <Shield className="h-6 w-6" />
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  const chartData = analisis?.factores.map(f => ({
    factor: f.tipo,
    valor: f.riesgo === 'Alto' ? 80 : f.riesgo === 'Moderado' ? 50 : 20
  })) || []

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="animate-slide-in-right">
        <h1 className="text-3xl font-bold text-gray-900">Análisis Predictivo de Riesgo</h1>
        <p className="mt-2 text-gray-600">
          Evaluación inteligente de tu perfil de salud basada en historial y patrones
        </p>
      </div>

      {/* Tarjeta principal de riesgo */}
      <div className={`bg-white rounded-lg shadow-lg p-8 border-2 ${getRiesgoColor(analisis?.riesgoGeneral).split(' ')[2]} animate-scale-in card-hover`}>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            {getRiesgoIcon(analisis?.riesgoGeneral)}
            <div className="ml-4">
              <h2 className="text-2xl font-bold">Nivel de Riesgo: {analisis?.riesgoGeneral}</h2>
              <p className="text-gray-600">Score: {analisis?.score}/100</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-4xl font-bold text-primary-600">{analisis?.score}%</div>
            <div className="text-sm text-gray-500">Riesgo Calculado</div>
          </div>
        </div>

        <div className="w-full bg-gray-200 rounded-full h-4 mb-6">
          <div
            className={`h-4 rounded-full transition-all ${
              analisis?.riesgoGeneral === 'Alto' ? 'bg-red-600' :
              analisis?.riesgoGeneral === 'Moderado' ? 'bg-yellow-600' : 'bg-green-600'
            }`}
            style={{ width: `${analisis?.score}%` }}
          ></div>
        </div>

        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
          <p className="text-blue-800">{analisis?.recomendaciones}</p>
        </div>
      </div>

      {/* Estadísticas */}
      {analisis?.estadisticas && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg shadow p-6">
            <Activity className="h-8 w-8 text-blue-500 mb-2" />
            <p className="text-sm text-gray-600">Total Diagnósticos</p>
            <p className="text-2xl font-bold text-gray-900">{analisis.estadisticas.totalDiagnosticos}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <Heart className="h-8 w-8 text-red-500 mb-2" />
            <p className="text-sm text-gray-600">Enfermedades Únicas</p>
            <p className="text-2xl font-bold text-gray-900">{analisis.estadisticas.enfermedadesUnicas}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <TrendingUp className="h-8 w-8 text-green-500 mb-2" />
            <p className="text-sm text-gray-600">Más Común</p>
            <p className="text-lg font-bold text-gray-900">{analisis.estadisticas.masComun}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <Brain className="h-8 w-8 text-purple-500 mb-2" />
            <p className="text-sm text-gray-600">Frecuencia</p>
            <p className="text-2xl font-bold text-gray-900">{analisis.estadisticas.frecuenciaMasComun}x</p>
          </div>
        </div>
      )}

      {/* Factores de riesgo */}
      {analisis?.factores.length > 0 && (
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Factores de Riesgo Detectados</h3>
          <div className="space-y-3">
            {analisis.factores.map((factor, idx) => (
              <div
                key={idx}
                className={`p-4 rounded-lg border-2 ${
                  factor.riesgo === 'Alto' ? 'bg-red-50 border-red-200' :
                  factor.riesgo === 'Moderado' ? 'bg-yellow-50 border-yellow-200' :
                  'bg-green-50 border-green-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-gray-900">{factor.tipo}</p>
                    <p className="text-sm text-gray-600">{factor.descripcion}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    factor.riesgo === 'Alto' ? 'bg-red-100 text-red-800' :
                    factor.riesgo === 'Moderado' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {factor.riesgo}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Gráfica de factores */}
      {chartData.length > 0 && (
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Visualización de Factores</h3>
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart data={chartData}>
              <PolarGrid />
              <PolarAngleAxis dataKey="factor" />
              <PolarRadiusAxis angle={90} domain={[0, 100]} />
              <Radar
                name="Riesgo"
                dataKey="valor"
                stroke="#0ea5e9"
                fill="#0ea5e9"
                fillOpacity={0.6}
              />
              <Tooltip />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}

export default AnalisisRiesgo

