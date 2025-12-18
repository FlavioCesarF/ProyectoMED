import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Calendar, User, FileText } from 'lucide-react'
import api from '../services/api'

const Historial = () => {
  const { pacienteId } = useParams()
  const [paciente, setPaciente] = useState(null)
  const [diagnosticos, setDiagnosticos] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [pacienteId])

  const fetchData = async () => {
    try {
      const [pacienteRes, diagnosticosRes] = await Promise.all([
        api.get(`/api/pacientes/${pacienteId}`),
        api.get(`/api/diagnosticos/paciente/${pacienteId}`),
      ])
      setPaciente(pacienteRes.data)
      setDiagnosticos(diagnosticosRes.data)
    } catch (error) {
      console.error('Error al cargar datos:', error)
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

  if (!paciente) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Paciente no encontrado</p>
        <Link to="/pacientes" className="text-primary-600 hover:underline mt-4 inline-block">
          Volver a pacientes
        </Link>
      </div>
    )
  }

  return (
    <div className="animate-fade-in">
      <div className="mb-6 animate-slide-in-right">
        <Link
          to="/pacientes"
          className="flex items-center text-primary-600 hover:text-primary-700 mb-4"
        >
          <ArrowLeft className="h-5 w-5 mr-2" />
          Volver a Pacientes
        </Link>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Historial Médico
            </h1>
            <p className="mt-2 text-gray-600">
              {paciente.nombre} {paciente.apellido}
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6 mb-6 animate-slide-in-left card-hover">
        <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
          <User className="h-5 w-5 mr-2" />
          Información del Paciente
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-500">Email</p>
            <p className="text-sm font-medium text-gray-900">{paciente.email || '-'}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Teléfono</p>
            <p className="text-sm font-medium text-gray-900">{paciente.telefono || '-'}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Documento</p>
            <p className="text-sm font-medium text-gray-900">{paciente.documento_identidad || '-'}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Fecha de Nacimiento</p>
            <p className="text-sm font-medium text-gray-900">{paciente.fecha_nacimiento || '-'}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6 animate-slide-in-left">
        <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
          <FileText className="h-5 w-5 mr-2" />
          Diagnósticos ({diagnosticos.length})
        </h2>

        {diagnosticos.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500">No hay diagnósticos registrados para este paciente</p>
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
                  className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">
                        {diagnostico.enfermedad_predicha}
                      </h3>
                      <div className="flex items-center text-sm text-gray-500 mt-1">
                        <Calendar className="h-4 w-4 mr-1" />
                        {new Date(diagnostico.created_at).toLocaleString('es-ES')}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-primary-600">
                        {diagnostico.probabilidad.toFixed(1)}%
                      </div>
                      <div className="text-xs text-gray-500">Probabilidad</div>
                    </div>
                  </div>

                  <div className="mb-3">
                    <p className="text-sm font-medium text-gray-700 mb-1">Síntomas:</p>
                    <div className="flex flex-wrap gap-2">
                      {sintomas.map((sintoma, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded"
                        >
                          {sintoma}
                        </span>
                      ))}
                    </div>
                  </div>

                  {alternativas.length > 0 && (
                    <div className="mb-3">
                      <p className="text-sm font-medium text-gray-700 mb-1">
                        Enfermedades Alternativas:
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {alternativas.map((alt, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded"
                          >
                            {alt.enfermedad} ({alt.probabilidad.toFixed(1)}%)
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {diagnostico.recomendaciones && (
                    <div className="mb-3">
                      <p className="text-sm font-medium text-gray-700 mb-1">Recomendaciones:</p>
                      <p className="text-sm text-gray-600 bg-blue-50 p-3 rounded">
                        {diagnostico.recomendaciones}
                      </p>
                    </div>
                  )}

                  {diagnostico.notas_medicas && (
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-1">Notas Médicas:</p>
                      <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded">
                        {diagnostico.notas_medicas}
                      </p>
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

export default Historial

