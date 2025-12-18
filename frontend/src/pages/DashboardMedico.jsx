import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Users, Stethoscope, FileText, Plus, Clock, Activity, Bot, AlertTriangle } from 'lucide-react'
import api from '../services/api'

const DashboardMedico = () => {
  const [stats, setStats] = useState({
    misPacientes: 0,
    misDiagnosticos: 0,
    diagnosticosHoy: 0,
  })
  const [recentPacientes, setRecentPacientes] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [pacientesRes, diagnosticosRes] = await Promise.all([
        api.get('/api/pacientes?limit=5'),
        api.get('/api/diagnosticos?limit=5'),
      ])

      setStats({
        misPacientes: pacientesRes.data.length,
        misDiagnosticos: diagnosticosRes.data.length,
        diagnosticosHoy: diagnosticosRes.data.filter(d => {
          const today = new Date().toDateString()
          const diagDate = new Date(d.created_at).toDateString()
          return today === diagDate
        }).length,
      })

      setRecentPacientes(pacientesRes.data)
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Panel Médico</h1>
        <p className="mt-2 text-gray-600">Gestiona tus pacientes y diagnósticos</p>
      </div>

      {/* Tarjetas de resumen */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Mis Pacientes</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.misPacientes}</p>
            </div>
            <Users className="h-12 w-12 text-blue-500" />
          </div>
          <Link to="/pacientes" className="text-sm text-blue-600 hover:text-blue-700 mt-4 inline-block">
            Ver todos →
          </Link>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Mis Diagnósticos</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.misDiagnosticos}</p>
            </div>
            <FileText className="h-12 w-12 text-green-500" />
          </div>
          <Link to="/diagnosticos" className="text-sm text-green-600 hover:text-green-700 mt-4 inline-block">
            Ver todos →
          </Link>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-orange-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Diagnósticos Hoy</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.diagnosticosHoy}</p>
            </div>
            <Clock className="h-12 w-12 text-orange-500" />
          </div>
        </div>
      </div>

      {/* Acciones rápidas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link
          to="/pacientes/nuevo"
          className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-lg shadow-md p-8 text-white hover:shadow-lg transition-all transform hover:scale-105"
        >
          <div className="flex items-center justify-between">
            <div>
              <Plus className="h-8 w-8 mb-3" />
              <h3 className="text-xl font-bold mb-2">Nuevo Paciente</h3>
              <p className="text-primary-100">Registra un nuevo paciente en el sistema</p>
            </div>
            <Users className="h-16 w-16 opacity-20" />
          </div>
        </Link>

        <Link
          to="/diagnostico"
          className="bg-gradient-to-r from-green-600 to-green-700 rounded-lg shadow-md p-8 text-white hover:shadow-lg transition-all transform hover:scale-105"
        >
          <div className="flex items-center justify-between">
            <div>
              <Stethoscope className="h-8 w-8 mb-3" />
              <h3 className="text-xl font-bold mb-2">Realizar Diagnóstico</h3>
              <p className="text-green-100">Usa la IA para diagnosticar síntomas</p>
            </div>
            <Activity className="h-16 w-16 opacity-20" />
          </div>
        </Link>
      </div>

      {/* Pacientes recientes */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900 flex items-center">
            <Users className="h-5 w-5 mr-2 text-primary-600" />
            Mis Pacientes Recientes
          </h2>
          <Link to="/pacientes" className="text-sm text-primary-600 hover:text-primary-700">
            Ver todos →
          </Link>
        </div>
        {recentPacientes.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Users className="h-12 w-12 mx-auto mb-2 text-gray-400" />
            <p>No tienes pacientes registrados</p>
            <Link
              to="/pacientes/nuevo"
              className="mt-4 inline-block text-primary-600 hover:text-primary-700"
            >
              Registrar primer paciente →
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recentPacientes.map((paciente) => (
              <Link
                key={paciente.id}
                to={`/historial/${paciente.id}`}
                className="border border-gray-200 rounded-lg p-4 hover:border-primary-500 hover:shadow-md transition-all"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {paciente.nombre} {paciente.apellido}
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">{paciente.email || 'Sin email'}</p>
                    {paciente.telefono && (
                      <p className="text-sm text-gray-500">{paciente.telefono}</p>
                    )}
                  </div>
                  <FileText className="h-8 w-8 text-primary-600" />
                </div>
                <div className="mt-3 pt-3 border-t border-gray-200">
                  <span className="text-xs text-primary-600 hover:text-primary-700">
                    Ver historial →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Herramientas innovadoras */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
        <Link
          to="/analisis-riesgo"
          className="bg-gradient-to-r from-orange-500 to-red-500 rounded-lg shadow-md p-6 text-white hover:shadow-lg transition-all transform hover:scale-105"
        >
          <div className="flex items-center justify-between">
            <div>
              <AlertTriangle className="h-8 w-8 mb-3 opacity-90" />
              <h3 className="text-xl font-bold mb-2">Análisis de Riesgo</h3>
              <p className="text-orange-100">Evaluación predictiva de riesgo de enfermedades</p>
            </div>
          </div>
        </Link>

        <Link
          to="/chatbot"
          className="bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg shadow-md p-6 text-white hover:shadow-lg transition-all transform hover:scale-105"
        >
          <div className="flex items-center justify-between">
            <div>
              <Bot className="h-8 w-8 mb-3 opacity-90" />
              <h3 className="text-xl font-bold mb-2">Chatbot Médico</h3>
              <p className="text-blue-100">Asistente IA para consultas rápidas</p>
            </div>
          </div>
        </Link>
      </div>
    </div>
  )
}

export default DashboardMedico

