import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'
import { Stethoscope, CheckCircle } from 'lucide-react'
import VideoBackground from '../components/VideoBackground'

const Login = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [registered, setRegistered] = useState(false)
  const { login } = useAuth()
  const { success, error: showError } = useToast()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  useEffect(() => {
    if (searchParams.get('registered') === 'true') {
      setRegistered(true)
    }
  }, [searchParams])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await login(email, password)
      success('Sesión iniciada correctamente')
      // Pequeño delay para asegurar que el estado se actualice
      setTimeout(() => {
        navigate('/dashboard')
      }, 100)
    } catch (err) {
      const errorMsg = err.response?.data?.detail || 'Error al iniciar sesión'
      setError(errorMsg)
      showError(errorMsg)
      setLoading(false)
    }
  }

  return (
    <VideoBackground
      videoSrc="/videos/clinica-background.mp4"
      posterSrc="/images/clinica-poster.jpg"
    >
      <div className="w-full max-w-md px-4 sm:px-6 lg:px-8 py-12">
        <div className="space-y-8 animate-fade-in">
        <div className="text-center animate-scale-in">
          <div className="flex justify-center">
            <div className="bg-primary-600 p-3 rounded-full hover-glow animate-float">
              <Stethoscope className="h-12 w-12 text-white" />
            </div>
          </div>
          <h2 className="mt-6 text-3xl font-extrabold text-white drop-shadow-lg">
            Clínica San Miguel
          </h2>
          <p className="mt-2 text-sm text-white drop-shadow-md">
            Sistema de Diagnóstico Inteligente
          </p>
          <p className="mt-1 text-xs text-white text-opacity-80 drop-shadow">
            © 2025 Flavio Cesar Flores Flores
          </p>
        </div>
        <form className="mt-8 space-y-6 bg-white bg-opacity-95 backdrop-blur-sm p-8 rounded-lg shadow-2xl animate-slide-in-right card-hover" onSubmit={handleSubmit}>
          {registered && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded flex items-center">
              <CheckCircle className="h-5 w-5 mr-2" />
              ¡Registro exitoso! Ahora puedes iniciar sesión.
            </div>
          )}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}
          <div className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 focus:z-10 sm:text-sm"
                placeholder="tu@email.com"
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                Contraseña
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 focus:z-10 sm:text-sm"
                placeholder="••••••••"
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50"
            >
              {loading ? 'Iniciando sesión...' : 'Iniciar sesión'}
            </button>
          </div>

          <div className="text-center">
            <p className="text-sm text-gray-600">
              ¿No tienes una cuenta?{' '}
              <Link to="/register" className="font-medium text-primary-600 hover:text-primary-500">
                Regístrate aquí
              </Link>
            </p>
          </div>
        </form>
        </div>
      </div>
    </VideoBackground>
  )
}

export default Login

