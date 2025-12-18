# 🎥 Instrucciones para Agregar Video de Fondo

## 📁 Ubicación del Video

Coloca tu video en la siguiente ubicación:
```
frontend/public/videos/clinica-background.mp4
```

## 📋 Requisitos del Video

### ✅ Recomendaciones Técnicas:

1. **Formato:** MP4 (H.264 codec)
2. **Duración:** 10-30 segundos (se reproducirá en loop)
3. **Resolución:** 1920x1080 (Full HD) o 1280x720 (HD)
4. **Tamaño:** Máximo 5-10 MB (comprimido)
5. **Aspecto:** Horizontal (landscape)
6. **Contenido:** Video sutil de clínica/hospital (sin personas identificables por privacidad)

### 🎬 Ideas de Contenido:

- Pasillos de clínica moderna
- Equipos médicos modernos
- Áreas de espera elegantes
- Exteriores de clínica
- Movimientos suaves y lentos
- Sin audio necesario (se reproduce silenciado por defecto)

## 🖼️ Imagen de Fallback (Poster)

Si el video no carga, se mostrará una imagen. Coloca tu imagen en:
```
frontend/public/images/clinica-poster.jpg
```

**Requisitos:**
- Formato: JPG o PNG
- Resolución: 1920x1080
- Tamaño: Máximo 500 KB
- Contenido: Imagen representativa de la clínica

## 🛠️ Herramientas para Optimizar Video

### Comprimir Video (Reducir tamaño):

**Opción 1: HandBrake (Gratis)**
- Descarga: https://handbrake.fr/
- Configuración recomendada:
  - Preset: Fast 1080p30
  - Quality: RF 23-28
  - Codec: H.264

**Opción 2: FFmpeg (Línea de comandos)**
```bash
ffmpeg -i video-original.mp4 -vcodec h264 -crf 28 -preset fast -vf scale=1920:1080 clinica-background.mp4
```

**Opción 3: Online (Sin instalar)**
- https://www.freeconvert.com/video-compressor
- https://www.clipchamp.com/

## 📝 Pasos para Agregar el Video

1. **Obtén o crea tu video:**
   - Puedes usar videos de stock gratuitos (Pexels, Pixabay)
   - O grabar tu propio video de la clínica

2. **Optimiza el video:**
   - Comprime para reducir tamaño
   - Asegúrate de que sea horizontal
   - Recorta a 10-30 segundos si es muy largo

3. **Coloca el archivo:**
   ```bash
   # Copia tu video a:
   frontend/public/videos/clinica-background.mp4
   ```

4. **Crea imagen de fallback (opcional pero recomendado):**
   ```bash
   # Toma un frame del video o usa una imagen relacionada
   frontend/public/images/clinica-poster.jpg
   ```

5. **Prueba:**
   - Inicia el servidor de desarrollo
   - Visita `/login` o `/register`
   - Verifica que el video se reproduzca correctamente

## ⚙️ Personalización

Si quieres cambiar la ruta del video, edita:
- `frontend/src/pages/Login.jsx` (línea del VideoBackground)
- `frontend/src/pages/Register.jsx` (línea del VideoBackground)

## 🎨 Características del Componente

- ✅ Reproducción automática en loop
- ✅ Silenciado por defecto (puede activarse)
- ✅ Controles de pausa/reproducción
- ✅ Overlay oscuro para legibilidad
- ✅ Fallback a imagen si el video falla
- ✅ Responsive (se adapta a móviles)
- ✅ Optimizado para rendimiento

## 🔍 Solución de Problemas

**El video no se reproduce:**
- Verifica que el archivo esté en `public/videos/`
- Verifica el formato (debe ser MP4)
- Revisa la consola del navegador para errores

**El video es muy pesado:**
- Comprime el video usando las herramientas mencionadas
- Reduce la resolución si es necesario
- Considera usar un video más corto

**No se ve bien en móviles:**
- El video se ajusta automáticamente
- Considera usar una resolución menor para móviles (opcional)

---

**Nota:** Si no tienes un video aún, el sistema mostrará un fondo degradado elegante como fallback.

