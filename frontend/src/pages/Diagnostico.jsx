import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { CheckCircle2, AlertCircle, Loader2 } from 'lucide-react'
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

const Diagnostico = () => {
  const { user } = useAuth()
  const { success, error: showError } = useToast()
  const navigate = useNavigate()
  const [pacientes, setPacientes] = useState([])
  const [pacienteSeleccionado, setPacienteSeleccionado] = useState('')
  const [sintomasSeleccionados, setSintomasSeleccionados] = useState([])
  const [sintomasAdicionales, setSintomasAdicionales] = useState('')
  const [notasMedicas, setNotasMedicas] = useState('')
  const [resultado, setResultado] = useState(null)
  const [loading, setLoading] = useState(false)
  const [predicting, setPredicting] = useState(false)

  useEffect(() => {
    if (user?.role === 'admin' || user?.role === 'medico') {
      fetchPacientes()
    }
  }, [user])

  const fetchPacientes = async () => {
    try {
      const response = await api.get('/api/pacientes')
      setPacientes(response.data)
    } catch (error) {
      console.error('Error al cargar pacientes:', error)
    }
  }

  const toggleSintoma = (sintoma) => {
    setSintomasSeleccionados((prev) =>
      prev.includes(sintoma)
        ? prev.filter((s) => s !== sintoma)
        : [...prev, sintoma]
    )
  }

  const handlePredecir = async () => {
    if (sintomasSeleccionados.length === 0 && !sintomasAdicionales.trim()) {
      showError('Por favor, selecciona al menos un síntoma')
      return
    }

    setPredicting(true)
    try {
      const response = await api.post('/api/diagnosticos/predict', {
        sintomas: sintomasSeleccionados,
        sintomas_adicionales: sintomasAdicionales || null,
      })
      setResultado(response.data)
      success('Diagnóstico generado exitosamente')
    } catch (error) {
      const errorMsg = 'Error al realizar la predicción: ' + (error.response?.data?.detail || error.message)
      showError(errorMsg)
    } finally {
      setPredicting(false)
    }
  }

  const handleGuardar = async () => {
    if (!pacienteSeleccionado) {
      showError('Por favor, selecciona un paciente')
      return
    }

    if (!resultado) {
      showError('Por favor, realiza una predicción primero')
      return
    }

    setLoading(true)
    try {
      await api.post('/api/diagnosticos', {
        paciente_id: parseInt(pacienteSeleccionado),
        sintomas: sintomasSeleccionados,
        sintomas_adicionales: sintomasAdicionales || null,
        notas_medicas: notasMedicas || null,
      })
      success('Diagnóstico guardado exitosamente')
      navigate('/pacientes')
    } catch (error) {
      const errorMsg = 'Error al guardar diagnóstico: ' + (error.response?.data?.detail || error.message)
      showError(errorMsg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="animate-fade-in">
      <div className="mb-6 animate-slide-in-right">
        <h1 className="text-3xl font-bold text-gray-900">Diagnóstico Inteligente</h1>
        <p className="mt-2 text-gray-600">Ingresa los síntomas para obtener un diagnóstico preliminar</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Formulario */}
        <div className="bg-white rounded-lg shadow-md p-6 animate-slide-in-left card-hover">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Síntomas del Paciente</h2>

          {(user?.role === 'admin' || user?.role === 'medico') && (
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Seleccionar Paciente
              </label>
              <select
                value={pacienteSeleccionado}
                onChange={(e) => setPacienteSeleccionado(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="">Seleccionar paciente...</option>
                {pacientes.map((paciente) => (
                  <option key={paciente.id} value={paciente.id}>
                    {paciente.nombre} {paciente.apellido}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Síntomas (selecciona todos los que apliquen)
            </label>
            <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto p-2 border border-gray-200 rounded-lg">
              {SINTOMAS_DISPONIBLES.map((sintoma) => (
                <label
                  key={sintoma}
                  className="flex items-center space-x-2 cursor-pointer hover:bg-gray-50 p-2 rounded"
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
              Síntomas Adicionales (opcional)
            </label>
            <textarea
              value={sintomasAdicionales}
              onChange={(e) => setSintomasAdicionales(e.target.value)}
              placeholder="Describe otros síntomas no listados..."
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          {(user?.role === 'admin' || user?.role === 'medico') && (
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Notas Médicas (opcional)
              </label>
              <textarea
                value={notasMedicas}
                onChange={(e) => setNotasMedicas(e.target.value)}
                placeholder="Observaciones adicionales..."
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          )}

          <div className="flex space-x-4">
            <button
              onClick={handlePredecir}
              disabled={predicting || (sintomasSeleccionados.length === 0 && !sintomasAdicionales.trim())}
              className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 flex items-center justify-center"
            >
              {predicting ? (
                <>
                  <Loader2 className="animate-spin h-5 w-5 mr-2" />
                  Analizando...
                </>
              ) : (
                'Analizar Síntomas'
              )}
            </button>
            {resultado && (user?.role === 'admin' || user?.role === 'medico') && (
              <button
                onClick={handleGuardar}
                disabled={loading || !pacienteSeleccionado}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
              >
                {loading ? 'Guardando...' : 'Guardar Diagnóstico'}
              </button>
            )}
          </div>
        </div>

        {/* Resultados */}
        <div className="bg-white rounded-lg shadow-md p-6 animate-slide-in-right card-hover">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Resultado del Diagnóstico</h2>

          {!resultado ? (
            <div className="text-center py-12 text-gray-500">
              <AlertCircle className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <p>Realiza un análisis de síntomas para ver los resultados</p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="bg-gradient-to-r from-primary-50 to-primary-100 p-6 rounded-lg border-2 border-primary-200">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-bold text-gray-900">
                    {resultado.enfermedad_predicha}
                  </h3>
                  <CheckCircle2 className="h-6 w-6 text-green-600" />
                </div>
                <div className="mt-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-600">Probabilidad</span>
                    <span className="text-lg font-bold text-primary-600">
                      {resultado.probabilidad.toFixed(1)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2.5">
                    <div
                      className="bg-primary-600 h-2.5 rounded-full transition-all"
                      style={{ width: `${resultado.probabilidad}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Explicación</h4>
                <p className="text-sm text-gray-600">{resultado.explicacion}</p>
              </div>

              {resultado.enfermedades_alternativas.length > 0 && (
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Enfermedades Alternativas</h4>
                  <ul className="space-y-2">
                    {resultado.enfermedades_alternativas.map((alt, idx) => (
                      <li key={idx} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                        <span className="text-sm text-gray-700">{alt.enfermedad}</span>
                        <span className="text-sm font-medium text-gray-600">
                          {alt.probabilidad.toFixed(1)}%
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Recomendaciones</h4>
                <p className="text-sm text-gray-600 bg-blue-50 p-4 rounded-lg">
                  {resultado.recomendaciones}
                </p>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
                <p className="text-xs text-yellow-800">
                  ⚠️ <strong>Importante:</strong> Este es un diagnóstico preliminar generado por IA.
                  Siempre consulte con un profesional médico para confirmar el diagnóstico y recibir
                  tratamiento adecuado.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Diagnostico

