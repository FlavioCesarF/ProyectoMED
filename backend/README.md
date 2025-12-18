# Backend - Sistema de Diagnóstico Médico

## Instalación

1. Crear entorno virtual:
```bash
python -m venv venv
source venv/bin/activate  # En Windows: venv\Scripts\activate
```

2. Instalar dependencias:
```bash
pip install -r requirements.txt
```

3. Entrenar el modelo de IA:
```bash
python init_model.py
```

4. Iniciar el servidor:
```bash
python -m uvicorn app.main:app --reload
```

El servidor estará disponible en: http://localhost:8000

## Documentación de la API

Una vez iniciado el servidor, puedes acceder a:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## Estructura

- `app/main.py`: Aplicación principal FastAPI
- `app/models.py`: Modelos de base de datos (SQLAlchemy)
- `app/schemas.py`: Esquemas Pydantic para validación
- `app/auth.py`: Autenticación JWT
- `app/database.py`: Configuración de base de datos
- `app/routes/`: Rutas de la API
  - `auth.py`: Autenticación
  - `pacientes.py`: Gestión de pacientes
  - `diagnosticos.py`: Diagnósticos y predicciones
  - `ai.py`: Endpoints de IA
  - `estadisticas.py`: Estadísticas del sistema
- `app/ai/model_trainer.py`: Entrenamiento y predicción del modelo

## Base de Datos

Se usa SQLite (archivo `clinica.db`). Se crea automáticamente al iniciar el servidor.

## Usuarios por Defecto

- **Admin**: admin@clinica.com / admin123
- **Médico**: medico@clinica.com / medico123
- **Paciente**: paciente@clinica.com / paciente123

