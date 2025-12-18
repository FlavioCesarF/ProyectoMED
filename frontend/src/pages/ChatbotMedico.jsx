import { useState, useRef, useEffect } from 'react'
import { Send, Bot, User, Sparkles, Loader2 } from 'lucide-react'
import api from '../services/api'

const ChatbotMedico = () => {
  const [messages, setMessages] = useState([
    {
      role: 'bot',
      content: '¡Hola! Soy tu asistente médico virtual. Puedo ayudarte con preguntas sobre síntomas, enfermedades y recomendaciones generales. ¿En qué puedo ayudarte?',
      timestamp: new Date()
    }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSend = async (e) => {
    e.preventDefault()
    if (!input.trim() || loading) return

    const userMessage = {
      role: 'user',
      content: input,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setLoading(true)

    try {
      // Simular respuesta inteligente basada en síntomas
      const response = await generateBotResponse(input)
      
      const botMessage = {
        role: 'bot',
        content: response,
        timestamp: new Date()
      }

      setMessages(prev => [...prev, botMessage])
    } catch (error) {
      const errorMessage = {
        role: 'bot',
        content: 'Lo siento, hubo un error al procesar tu consulta. Por favor, intenta de nuevo.',
        timestamp: new Date()
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setLoading(false)
    }
  }

  const generateBotResponse = async (userInput) => {
    // Análisis básico de la consulta
    const lowerInput = userInput.toLowerCase()
    
    // Detectar si menciona síntomas
    const sintomas = ['fiebre', 'dolor', 'tos', 'nauseas', 'mareo', 'fatiga', 'dolor cabeza']
    const tieneSintomas = sintomas.some(s => lowerInput.includes(s))

    if (tieneSintomas) {
      // Si menciona síntomas, sugerir diagnóstico
      return `Entiendo que estás experimentando algunos síntomas. Te recomiendo usar nuestro sistema de diagnóstico inteligente para obtener un análisis más preciso. 

Mientras tanto, te sugiero:
- Mantenerte hidratado
- Descansar adecuadamente
- Si los síntomas persisten o empeoran, consulta con un médico

¿Te gustaría que te ayude a realizar un diagnóstico más detallado?`
    }

    // Respuestas predefinidas inteligentes
    if (lowerInput.includes('horario') || lowerInput.includes('cuándo')) {
      return 'Nuestro sistema está disponible 24/7. Puedes realizar diagnósticos en cualquier momento. Para consultas presenciales, te recomiendo contactar directamente con la clínica.'
    }

    if (lowerInput.includes('emergencia') || lowerInput.includes('urgente')) {
      return '⚠️ Si es una emergencia médica, llama inmediatamente a los servicios de emergencia (911 o tu número local). Este sistema es para consultas no urgentes y diagnósticos preliminares.'
    }

    if (lowerInput.includes('prevención') || lowerInput.includes('prevenir')) {
      return 'Para prevenir enfermedades, te recomiendo:\n- Lavado frecuente de manos\n- Vacunación al día\n- Alimentación balanceada\n- Ejercicio regular\n- Descanso adecuado\n- Evitar contacto con personas enfermas\n\n¿Hay alguna enfermedad específica sobre la que quieras información de prevención?'
    }

    // Respuesta genérica inteligente
    return `Gracias por tu consulta. Como asistente médico virtual, puedo ayudarte con:
- Información sobre síntomas comunes
- Recomendaciones generales de salud
- Guiarte en el uso del sistema de diagnóstico
- Información sobre prevención

Para diagnósticos más precisos, te recomiendo usar nuestro sistema de diagnóstico inteligente que analiza tus síntomas con IA avanzada.

¿Hay algo específico en lo que pueda ayudarte?`
  }

  return (
    <div className="h-[calc(100vh-200px)] flex flex-col bg-white rounded-lg shadow-lg animate-fade-in">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 p-4 rounded-t-lg text-white">
        <div className="flex items-center">
          <Bot className="h-6 w-6 mr-2" />
          <div>
            <h2 className="text-lg font-bold">Asistente Médico Virtual</h2>
            <p className="text-sm text-primary-100">Powered by AI</p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message, idx) => (
          <div
            key={idx}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] rounded-lg p-3 ${
                message.role === 'user'
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-900'
              }`}
            >
              <div className="flex items-start">
                {message.role === 'bot' && (
                  <Bot className="h-5 w-5 mr-2 mt-0.5 text-primary-600" />
                )}
                {message.role === 'user' && (
                  <User className="h-5 w-5 mr-2 mt-0.5" />
                )}
                <div className="flex-1">
                  <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                  <p className="text-xs mt-1 opacity-70">
                    {message.timestamp.toLocaleTimeString('es-ES', {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-gray-100 rounded-lg p-3">
              <Loader2 className="animate-spin h-5 w-5 text-primary-600" />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="border-t p-4 bg-gray-50 rounded-b-lg">
        <div className="flex space-x-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Escribe tu pregunta..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
          >
            <Send className="h-5 w-5" />
          </button>
        </div>
        <p className="text-xs text-gray-500 mt-2">
          💡 Tip: Puedes preguntar sobre síntomas, prevención, o pedir recomendaciones
        </p>
      </form>
    </div>
  )
}

export default ChatbotMedico

