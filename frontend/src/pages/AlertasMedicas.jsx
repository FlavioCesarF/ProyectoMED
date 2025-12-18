import { useEffect, useState } from 'react'
import { Bell, AlertTriangle, CheckCircle, Clock, TrendingUp } from 'lucide-react'
import api from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'

const AlertasMedicas = () => {
  const { user } = useAuth()
  const { success, warning, error } = useToast()
  const [alertas, setAlertas] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAlertas()
    // Simular alertas en tiempo real cada 30 segundos
    const interval = setInterval(fetchAlertas, 30000)
    return () => clearInterval(interval)
  }, [])

  const fetchAlertas = async () => {
    try {
      // Obtener diagnósticos recientes
      const diagnosticosRes = await api.get('/api/diagnosticos?limit=10')
      const diagnosticos = diagnosticosRes.data

      // Generar alertas inteligentes
      const nuevasAlertas = []

      // Alerta: Alta frecuencia de diagnósticos
      if (diagnosticos.length > 5) {
        nuevasAlertas.push({
          id: 'alta-frecuencia',
          tipo: 'warning',
          titulo: 'Alta Frecuencia de Consultas',
          mensaje: `Se han registrado ${diagnosticos.length} diagnósticos recientes. Considera revisar las tendencias.`,
          icono: TrendingUp,
          fecha: new Date(),
        })
      }

      // Alerta: Enfermedades repetitivas
      const enfermedades = diagnosticos.map(d => d.enfermedad_predicha)
      const frecuencias = {}
      enfermedades.forEach(e => {
        frecuencias[e] = (frecuencias[e] || 0) + 1
      })
      const enfermedadRepetida = Object.entries(frecuencias).find(([_, count]) => count >= 3)
      if (enfermedadRepetida) {
        nuevasAlertas.push({
          id: 'enfermedad-repetida',
          tipo: 'info',
          titulo: 'Patrón Detectado',
          mensaje: `La enfermedad "${enfermedadRepetida[0]}" aparece frecuentemente. Podría indicar un brote o tendencia.`,
          icono: AlertTriangle,
          fecha: new Date(),
        })
      }

      // Alerta: Diagnósticos de alta probabilidad
      const diagnosticosAltaProb = diagnosticos.filter(d => d.probabilidad >= 85)
      if (diagnosticosAltaProb.length > 0) {
        nuevasAlertas.push({
          id: 'alta-probabilidad',
          tipo: 'success',
          titulo: 'Diagnósticos de Alta Confianza',
          mensaje: `${diagnosticosAltaProb.length} diagnóstico(s) con probabilidad superior al 85%.`,
          icono: CheckCircle,
          fecha: new Date(),
        })
      }

      setAlertas(nuevasAlertas)
    } catch (error) {
      console.error('Error al cargar alertas:', error)
    } finally {
      setLoading(false)
    }
  }

  const getTipoColor = (tipo) => {
    switch (tipo) {
      case 'warning':
        return 'bg-yellow-50 border-yellow-200 text-yellow-800'
      case 'error':
        return 'bg-red-50 border-red-200 text-red-800'
      case 'success':
        return 'bg-green-50 border-green-200 text-green-800'
      default:
        return 'bg-blue-50 border-blue-200 text-blue-800'
    }
  }

  const getTipoIcon = (tipo) => {
    switch (tipo) {
      case 'warning':
        return <AlertTriangle className="h-6 w-6 text-yellow-600" />
      case 'error':
        return <AlertTriangle className="h-6 w-6 text-red-600" />
      case 'success':
        return <CheckCircle className="h-6 w-6 text-green-600" />
      default:
        return <Bell className="h-6 w-6 text-blue-600" />
    }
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
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center">
          <Bell className="h-8 w-8 mr-3 text-primary-600 animate-float" />
          Alertas Médicas Inteligentes
        </h1>
        <p className="mt-2 text-gray-600">
          Sistema de notificaciones automáticas basado en análisis de datos
        </p>
      </div>

      {alertas.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <CheckCircle className="h-16 w-16 mx-auto mb-4 text-green-500" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            No hay alertas activas
          </h3>
          <p className="text-gray-600">
            El sistema está monitoreando continuamente. Se te notificará cuando se detecten patrones importantes.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {alertas.map((alerta, index) => {
            const Icono = alerta.icono
            return (
              <div
                key={alerta.id}
                className={`bg-white rounded-lg shadow-md p-6 border-l-4 ${getTipoColor(alerta.tipo)} animate-slide-in-right card-hover`}
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="flex items-start">
                  <div className="flex-shrink-0 mr-4">
                    {getTipoIcon(alerta.tipo)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {alerta.titulo}
                      </h3>
                      <span className="text-xs text-gray-500 flex items-center">
                        <Clock className="h-4 w-4 mr-1" />
                        {alerta.fecha.toLocaleTimeString('es-ES', {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>
                    <p className="text-gray-700">{alerta.mensaje}</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6 border-2 border-blue-200">
        <h3 className="font-semibold text-gray-900 mb-2 flex items-center">
          <TrendingUp className="h-5 w-5 mr-2 text-primary-600" />
          Sistema de Monitoreo Activo
        </h3>
        <p className="text-sm text-gray-600">
          El sistema analiza automáticamente los diagnósticos cada 30 segundos para detectar:
        </p>
        <ul className="list-disc list-inside text-sm text-gray-600 mt-2 space-y-1">
          <li>Patrones de enfermedades repetitivas</li>
          <li>Alta frecuencia de consultas</li>
          <li>Diagnósticos de alta confianza</li>
          <li>Tendencias poblacionales</li>
        </ul>
      </div>
    </div>
  )
}

export default AlertasMedicas

