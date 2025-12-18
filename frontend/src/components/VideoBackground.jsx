import { useState, useRef, useEffect } from 'react'
import { Pause, Play, Volume2, VolumeX } from 'lucide-react'

const VideoBackground = ({ videoSrc, posterSrc, children, className = '' }) => {
  const [isPaused, setIsPaused] = useState(false)
  const [isMuted, setIsMuted] = useState(true) // Por defecto silenciado
  const [showControls, setShowControls] = useState(true)
  const [videoError, setVideoError] = useState(false)
  const videoRef = useRef(null)

  useEffect(() => {
    // Ocultar controles después de 3 segundos
    const timer = setTimeout(() => {
      setShowControls(false)
    }, 3000)

    return () => clearTimeout(timer)
  }, [])

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPaused) {
        videoRef.current.play()
      } else {
        videoRef.current.pause()
      }
      setIsPaused(!isPaused)
    }
  }

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted
      setIsMuted(!isMuted)
    }
  }

  const handleVideoError = () => {
    setVideoError(true)
  }

  return (
    <div className={`relative min-h-screen overflow-hidden ${className}`}>
      {/* Video de fondo */}
      <div className="absolute inset-0 z-0">
        {!videoError ? (
          <video
            ref={videoRef}
            autoPlay
            loop
            muted={isMuted}
            playsInline
            className="absolute inset-0 w-full h-full object-cover"
            poster={posterSrc}
            onError={handleVideoError}
          >
            <source src={videoSrc} type="video/mp4" />
            Tu navegador no soporta videos HTML5.
          </video>
        ) : (
          // Fallback a imagen si el video falla
          <div 
            className="absolute inset-0 w-full h-full bg-gradient-to-br from-primary-600 to-primary-800"
            style={{
              backgroundImage: posterSrc ? `url(${posterSrc})` : 'none',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          />
        )}
        
        {/* Overlay oscuro para legibilidad */}
        <div className="absolute inset-0 bg-black bg-opacity-50"></div>
      </div>

      {/* Controles del video (aparecen al hover) */}
      <div
        className="absolute bottom-4 right-4 z-20 flex gap-2 transition-opacity duration-300"
        onMouseEnter={() => setShowControls(true)}
        onMouseLeave={() => setShowControls(false)}
        style={{ opacity: showControls ? 1 : 0 }}
      >
        <button
          onClick={togglePlay}
          className="bg-black bg-opacity-50 hover:bg-opacity-70 text-white p-2 rounded-full transition-all hover:scale-110"
          aria-label={isPaused ? 'Reproducir' : 'Pausar'}
        >
          {isPaused ? <Play size={20} /> : <Pause size={20} />}
        </button>
        <button
          onClick={toggleMute}
          className="bg-black bg-opacity-50 hover:bg-opacity-70 text-white p-2 rounded-full transition-all hover:scale-110"
          aria-label={isMuted ? 'Activar sonido' : 'Silenciar'}
        >
          {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
        </button>
      </div>

      {/* Contenido sobre el video */}
      <div className="relative z-10 min-h-screen flex items-center justify-center">
        {children}
      </div>
    </div>
  )
}

export default VideoBackground

