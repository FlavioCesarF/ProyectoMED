import { useState } from 'react'
import { CheckCircle2, AlertCircle, Loader2, Sparkles, Heart, Shield, Bot, AlertTriangle, History } from 'lucide-react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'

const SINTOMAS_DISPONIBLES = [
  'fiebre',
  'dolor cabeza',
  'congestion nasal',
  'tos',
  'estornudos',
  'dolor garganta',
  'dificultad tragar',
  'dificultad respirar',
  'flema',
  'nauseas',
  'vomitos',
  'dolor estomago',
  'acidez',
  'erupcion piel',
  'picazon',
  'enrojecimiento',
  'ojos rojos',
  'lagrimeo',
  'dolor muscular',
  'fatiga',
  'escalofrios',
  'dolor facial',
  'presion senos',
]

const DashboardPaciente = () => {
  const { user, loading: authLoading } = useAuth()
  const { success, error: showError } = useToast()
  const [sintomasSeleccionados, setSintomasSeleccionados] = useState([])
  const [sintomasAdicionales, setSintomasAdicionales] = useState('')
  const [resultado, setResultado] = useState(null)
  const [loading, setLoading] = useState(false)
  const [historial, setHistorial] = useState([])

  // Mostrar loading mientras se carga el usuario
  if (authLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  // Si no hay usuario, no debería llegar aquí (PrivateRoute lo maneja), pero por seguridad
  if (!user) {
    return null
  }

  const toggleSintoma = (sintoma) => {
    setSintomasSeleccionados((prev) =>
      prev.includes(sintoma)
        ? prev.filter((s) => s !== sintoma)
        : [...prev, sintoma]
    )
  }

  const handleDiagnostico = async () => {
    if (sintomasSeleccionados.length === 0 && !sintomasAdicionales.trim()) {
      showError('Por favor, selecciona al menos un síntoma')
      return
    }

    setLoading(true)
    try {
      // Primero obtener la predicción
      const predictResponse = await api.post('/api/diagnosticos/predict', {
        sintomas: sintomasSeleccionados,
        sintomas_adicionales: sintomasAdicionales || null,
      })
      
      // Guardar el diagnóstico en la base de datos automáticamente
      // El backend creará el perfil de paciente si no existe
      try {
        const saveResponse = await api.post('/api/diagnosticos/', {
          paciente_id: 0, // Se ignorará y se usará el perfil del paciente actual
          sintomas: sintomasSeleccionados,
          sintomas_adicionales: sintomasAdicionales || null,
          notas_medicas: null
        })
        console.log('Diagnóstico guardado exitosamente:', saveResponse.data)
      } catch (saveError) {
        // Si falla al guardar, aún mostramos el resultado pero informamos
        console.error('Error al guardar diagnóstico:', saveError.response?.data || saveError.message)
        const errorMsg = saveError.response?.data?.detail || 'No se pudo guardar en el historial'
        showError(`Diagnóstico generado pero ${errorMsg}`)
      }
      
      setResultado(predictResponse.data)
      success('Diagnóstico generado y guardado en tu historial clínico')
    } catch (error) {
      const errorMsg = 'Error al realizar el diagnóstico: ' + (error.response?.data?.detail || error.message)
      showError(errorMsg)
    } finally {
      setLoading(false)
    }
  }

  const handleNuevoDiagnostico = () => {
    setResultado(null)
    setSintomasSeleccionados([])
    setSintomasAdicionales('')
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header con bienvenida */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-lg shadow-lg p-8 text-white animate-slide-in-right gradient-animated">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Bienvenido, {user?.full_name}</h1>
            <p className="text-primary-100">
              Usa nuestra inteligencia artificial para obtener un diagnóstico preliminar basado en tus síntomas
            </p>
          </div>
          <Sparkles className="h-16 w-16 opacity-20 animate-float" />
        </div>
      </div>

      {/* Información importante */}
      <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-lg">
        <div className="flex items-start">
          <Shield className="h-6 w-6 text-blue-600 mr-3 mt-0.5" />
          <div>
            <h3 className="font-semibold text-blue-900 mb-1">Importante</h3>
            <p className="text-sm text-blue-800">
              Este sistema proporciona diagnósticos preliminares basados en IA. Siempre consulta con un profesional médico 
              para confirmar cualquier diagnóstico y recibir el tratamiento adecuado.
            </p>
          </div>
        </div>
      </div>

      {!resultado ? (
        /* Formulario de síntomas */
        <div className="bg-white rounded-lg shadow-md p-6 animate-slide-in-left card-hover">
          <div className="flex items-center mb-6">
            <Heart className="h-6 w-6 text-primary-600 mr-2" />
            <h2 className="text-2xl font-bold text-gray-900">Describe tus Síntomas</h2>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Selecciona todos los síntomas que estés experimentando:
            </label>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 max-h-96 overflow-y-auto p-4 border border-gray-200 rounded-lg bg-gray-50">
              {SINTOMAS_DISPONIBLES.map((sintoma) => (
                <label
                  key={sintoma}
                  className={`flex items-center space-x-2 cursor-pointer p-2 rounded-lg transition-all ${
                    sintomasSeleccionados.includes(sintoma)
                      ? 'bg-primary-100 border-2 border-primary-500'
                      : 'bg-white border-2 border-gray-200 hover:border-primary-300'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={sintomasSeleccionados.includes(sintoma)}
                    onChange={() => toggleSintoma(sintoma)}
                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  />
                  <span className="text-sm text-gray-700 capitalize">{sintoma}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Síntomas adicionales (opcional)
            </label>
            <textarea
              value={sintomasAdicionales}
              onChange={(e) => setSintomasAdicionales(e.target.value)}
              placeholder="Describe otros síntomas que no estén en la lista..."
              rows={4}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <button
            onClick={handleDiagnostico}
            disabled={loading || (sintomasSeleccionados.length === 0 && !sintomasAdicionales.trim())}
            className="w-full px-6 py-4 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-lg hover:from-primary-700 hover:to-primary-800 disabled:opacity-50 disabled:cursor-not-allowed font-semibold text-lg shadow-lg hover:shadow-xl transition-smooth flex items-center justify-center hover-lift hover-glow"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin h-6 w-6 mr-2" />
                Analizando síntomas...
              </>
            ) : (
              <>
                <Sparkles className="h-6 w-6 mr-2" />
                Obtener Diagnóstico con IA
              </>
            )}
          </button>
        </div>
      ) : (
        /* Resultado del diagnóstico */
        <div className="space-y-6 animate-fade-in">
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg shadow-lg p-8 border-2 border-green-200 animate-scale-in card-hover">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center">
                <CheckCircle2 className="h-8 w-8 text-green-600 mr-3" />
                <h2 className="text-2xl font-bold text-gray-900">Resultado del Diagnóstico</h2>
              </div>
              <div className="flex gap-2">
                <Link
                  to="/mi-historial"
                  className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 border border-primary-300 flex items-center"
                >
                  <History className="h-4 w-4 mr-2" />
                  Ver Historial
                </Link>
                <button
                  onClick={handleNuevoDiagnostico}
                  className="px-4 py-2 bg-white text-primary-600 rounded-lg hover:bg-primary-50 border border-primary-300"
                >
                  Nuevo Diagnóstico
                </button>
              </div>
            </div>

            <div className="bg-white rounded-lg p-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-900">{resultado.enfermedad_predicha}</h3>
                <div className="text-right">
                  <div className="text-3xl font-bold text-primary-600">
                    {resultado.probabilidad.toFixed(1)}%
                  </div>
                  <div className="text-sm text-gray-500">Probabilidad</div>
                </div>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3 mb-4">
                <div
                  className="bg-gradient-to-r from-primary-600 to-primary-700 h-3 rounded-full transition-all"
                  style={{ width: `${resultado.probabilidad}%` }}
                ></div>
              </div>
              <p className="text-gray-600">{resultado.explicacion}</p>
            </div>

            {resultado.enfermedades_alternativas.length > 0 && (
              <div className="mb-6">
                <h4 className="font-semibold text-gray-900 mb-3">Otras Posibilidades:</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {resultado.enfermedades_alternativas.map((alt, idx) => (
                    <div key={idx} className="bg-white p-4 rounded-lg border border-gray-200">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium text-gray-700">{alt.enfermedad}</span>
                        <span className="text-sm font-bold text-primary-600">
                          {alt.probabilidad.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-lg">
              <h4 className="font-semibold text-blue-900 mb-2">Recomendaciones:</h4>
              <p className="text-blue-800">{resultado.recomendaciones}</p>
            </div>

            <div className="mt-6 bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded-lg">
              <div className="flex items-start">
                <AlertCircle className="h-5 w-5 text-yellow-600 mr-2 mt-0.5" />
                <p className="text-sm text-yellow-800">
                  <strong>Recordatorio:</strong> Este es un diagnóstico preliminar. Consulta con un médico 
                  profesional para confirmar el diagnóstico y recibir el tratamiento adecuado.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Herramientas adicionales */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
        <Link
          to="/mi-historial"
          className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-all border-2 border-transparent hover:border-primary-500 card-hover"
        >
          <div className="flex items-center">
            <div className="bg-primary-100 p-3 rounded-full mr-4">
              <History className="h-6 w-6 text-primary-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Mi Historial Clínico</h3>
              <p className="text-sm text-gray-600">Ver todas tus consultas previas</p>
            </div>
          </div>
        </Link>

        <Link
          to="/analisis-riesgo"
          className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-all border-2 border-transparent hover:border-orange-500 card-hover"
        >
          <div className="flex items-center">
            <div className="bg-orange-100 p-3 rounded-full mr-4">
              <AlertTriangle className="h-6 w-6 text-orange-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Análisis de Riesgo</h3>
              <p className="text-sm text-gray-600">Evalúa tu perfil de riesgo de salud</p>
            </div>
          </div>
        </Link>

        <Link
          to="/chatbot"
          className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-all border-2 border-transparent hover:border-blue-500 card-hover"
        >
          <div className="flex items-center">
            <div className="bg-blue-100 p-3 rounded-full mr-4">
              <Bot className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Chatbot Médico</h3>
              <p className="text-sm text-gray-600">Consulta con nuestro asistente IA</p>
            </div>
          </div>
        </Link>
      </div>
    </div>
  )
}

export default DashboardPaciente

