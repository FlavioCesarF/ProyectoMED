import { useEffect, useState } from 'react'
import { Calendar, FileText, AlertCircle, CheckCircle2, Loader2, RefreshCw } from 'lucide-react'
import api from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'
import SkeletonLoader from '../components/SkeletonLoader'

const MiHistorial = () => {
  const { user } = useAuth()
  const { error: showError, success } = useToast()
  const [diagnosticos, setDiagnosticos] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    fetchHistorial()
  }, [])

  const fetchHistorial = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true)
      } else {
        setLoading(true)
      }
      const response = await api.get('/api/diagnosticos/mi-historial')
      console.log('Historial recibido:', response.data)
      setDiagnosticos(response.data || [])
      if (isRefresh && response.data && response.data.length > 0) {
        success(`Historial actualizado. ${response.data.length} consulta(s) encontrada(s)`)
      }
    } catch (error) {
      console.error('Error al cargar historial:', error.response?.data || error.message)
      const errorMsg = error.response?.data?.detail || 'Error al cargar tu historial de consultas'
      showError(errorMsg)
      setDiagnosticos([])
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <SkeletonLoader count={3} />
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-lg shadow-lg p-8 text-white animate-slide-in-right gradient-animated">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Mi Historial Clínico</h1>
            <p className="text-primary-100">
              Visualiza todas las consultas y diagnósticos que has realizado
            </p>
          </div>
          <FileText className="h-16 w-16 opacity-20 animate-float" />
        </div>
      </div>

      {/* Información importante */}
      <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-lg">
        <div className="flex items-start">
          <AlertCircle className="h-6 w-6 text-blue-600 mr-3 mt-0.5" />
          <div>
            <h3 className="font-semibold text-blue-900 mb-1">Recordatorio Importante</h3>
            <p className="text-sm text-blue-800">
              Este historial muestra tus diagnósticos preliminares basados en IA. 
              Siempre consulta con un profesional médico para confirmar cualquier diagnóstico 
              y recibir el tratamiento adecuado.
            </p>
          </div>
        </div>
      </div>

      {/* Estadísticas rápidas */}
      {diagnosticos.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg shadow-md p-6 card-hover">
            <div className="flex items-center">
              <div className="bg-primary-100 p-3 rounded-full mr-4">
                <FileText className="h-6 w-6 text-primary-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{diagnosticos.length}</p>
                <p className="text-sm text-gray-600">Consultas Totales</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6 card-hover">
            <div className="flex items-center">
              <div className="bg-green-100 p-3 rounded-full mr-4">
                <CheckCircle2 className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {new Set(diagnosticos.map(d => d.enfermedad_predicha)).size}
                </p>
                <p className="text-sm text-gray-600">Enfermedades Diferentes</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6 card-hover">
            <div className="flex items-center">
              <div className="bg-orange-100 p-3 rounded-full mr-4">
                <Calendar className="h-6 w-6 text-orange-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {diagnosticos.length > 0 
                    ? new Date(diagnosticos[0].created_at).toLocaleDateString('es-ES', { month: 'short', day: 'numeric' })
                    : '-'
                  }
                </p>
                <p className="text-sm text-gray-600">Última Consulta</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Lista de diagnósticos */}
      <div className="bg-white rounded-lg shadow-md p-6 animate-slide-in-left">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900 flex items-center">
            <FileText className="h-5 w-5 mr-2" />
            Mis Consultas ({diagnosticos.length})
          </h2>
          <button
            onClick={fetchHistorial}
            disabled={refreshing}
            className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 transition-colors"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Actualizar
          </button>
        </div>

        {diagnosticos.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg mb-2">No tienes consultas registradas aún</p>
            <p className="text-gray-400 text-sm">
              Realiza tu primera consulta desde el dashboard para comenzar tu historial médico
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {diagnosticos.map((diagnostico) => {
              const sintomas = JSON.parse(diagnostico.sintomas || '[]')
              const alternativas = diagnostico.enfermedades_alternativas
                ? JSON.parse(diagnostico.enfermedades_alternativas)
                : []

              return (
                <div
                  key={diagnostico.id}
                  className="border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-all card-hover"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center mb-2">
                        <h3 className="text-xl font-bold text-gray-900 mr-3">
                          {diagnostico.enfermedad_predicha}
                        </h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          diagnostico.probabilidad >= 80 
                            ? 'bg-green-100 text-green-800'
                            : diagnostico.probabilidad >= 60
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-orange-100 text-orange-800'
                        }`}>
                          {diagnostico.probabilidad.toFixed(1)}% confianza
                        </span>
                      </div>
                      <div className="flex items-center text-sm text-gray-500">
                        <Calendar className="h-4 w-4 mr-1" />
                        {new Date(diagnostico.created_at).toLocaleString('es-ES', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </div>
                    </div>
                    <div className="text-right ml-4">
                      <div className="text-3xl font-bold text-primary-600">
                        {diagnostico.probabilidad.toFixed(1)}%
                      </div>
                      <div className="text-xs text-gray-500">Probabilidad</div>
                    </div>
                  </div>

                  {/* Barra de probabilidad */}
                  <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
                    <div
                      className={`h-2 rounded-full transition-all ${
                        diagnostico.probabilidad >= 80 
                          ? 'bg-green-500'
                          : diagnostico.probabilidad >= 60
                          ? 'bg-yellow-500'
                          : 'bg-orange-500'
                      }`}
                      style={{ width: `${diagnostico.probabilidad}%` }}
                    ></div>
                  </div>

                  {/* Síntomas */}
                  <div className="mb-4">
                    <p className="text-sm font-semibold text-gray-700 mb-2">Síntomas reportados:</p>
                    <div className="flex flex-wrap gap-2">
                      {sintomas.map((sintoma, idx) => (
                        <span
                          key={idx}
                          className="px-3 py-1 bg-primary-50 text-primary-700 text-sm rounded-full border border-primary-200"
                        >
                          {sintoma}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Enfermedades alternativas */}
                  {alternativas.length > 0 && (
                    <div className="mb-4">
                      <p className="text-sm font-semibold text-gray-700 mb-2">
                        Otras posibilidades consideradas:
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {alternativas.map((alt, idx) => (
                          <span
                            key={idx}
                            className="px-3 py-1 bg-yellow-50 text-yellow-800 text-sm rounded-full border border-yellow-200"
                          >
                            {alt.enfermedad} ({alt.probabilidad.toFixed(1)}%)
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Recomendaciones */}
                  {diagnostico.recomendaciones && (
                    <div className="mb-4 bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
                      <p className="text-sm font-semibold text-blue-900 mb-1">Recomendaciones:</p>
                      <p className="text-sm text-blue-800">{diagnostico.recomendaciones}</p>
                    </div>
                  )}

                  {/* Notas médicas (si las hay) */}
                  {diagnostico.notas_medicas && (
                    <div className="bg-gray-50 border-l-4 border-gray-400 p-4 rounded">
                      <p className="text-sm font-semibold text-gray-900 mb-1">Notas médicas:</p>
                      <p className="text-sm text-gray-700">{diagnostico.notas_medicas}</p>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export default MiHistorial

