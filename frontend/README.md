# Frontend - Sistema de Diagnóstico Médico

## Instalación

1. Instalar dependencias:
```bash
npm install
```

2. Iniciar servidor de desarrollo:
```bash
npm run dev
```

La aplicación estará disponible en: http://localhost:5173

## Build para Producción

```bash
npm run build
```

Los archivos se generarán en la carpeta `dist/`

## Estructura

- `src/App.jsx`: Componente principal y rutas
- `src/pages/`: Páginas de la aplicación
  - `Login.jsx`: Página de inicio de sesión
  - `Dashboard.jsx`: Panel principal
  - `Pacientes.jsx`: Lista de pacientes
  - `NuevoPaciente.jsx`: Formulario de nuevo paciente
  - `Diagnostico.jsx`: Formulario de diagnóstico
  - `Historial.jsx`: Historial médico de un paciente
  - `Estadisticas.jsx`: Panel de estadísticas (solo admin)
- `src/components/`: Componentes reutilizables
  - `Layout.jsx`: Layout principal con sidebar
  - `PrivateRoute.jsx`: Protección de rutas
- `src/contexts/`: Contextos de React
  - `AuthContext.jsx`: Contexto de autenticación
- `src/services/`: Servicios
  - `api.js`: Cliente Axios configurado

## Tecnologías

- React 18
- React Router DOM
- Axios
- Tailwind CSS
- Recharts (gráficas)
- Lucide React (iconos)

