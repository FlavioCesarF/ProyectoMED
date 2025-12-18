from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import init_db
from app.routes import auth, pacientes, diagnosticos, ai, estadisticas, usuarios
from app.models import User, Paciente, Diagnostico
from app.auth import get_password_hash
from sqlalchemy.orm import Session
from app.database import SessionLocal

app = FastAPI(
    title="Sistema de Diagnóstico Médico - Clínica San Miguel",
    description="Sistema inteligente de diagnóstico basado en síntomas",
    version="1.0.0",
    contact={
        "name": "Flavio Cesar Flores Flores",
        "email": "flavio.cesar.flores@example.com"
    },
    license_info={
        "name": "Propietario",
        "identifier": "© 2025 Flavio Cesar Flores Flores. Todos los derechos reservados."
    }
)

# Configurar CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],  # Vite y React por defecto
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Incluir rutas
app.include_router(auth.router)
app.include_router(pacientes.router)
app.include_router(diagnosticos.router)
app.include_router(ai.router)
app.include_router(estadisticas.router)
app.include_router(usuarios.router)

@app.on_event("startup")
async def startup_event():
    """Inicializar base de datos y crear usuarios por defecto"""
    init_db()
    
    # Crear usuarios por defecto si no existen
    db = SessionLocal()
    try:
        # Verificar si ya existen usuarios
        if db.query(User).count() == 0:
            # Crear administrador
            try:
                admin = User(
                    email="admin@clinica.com",
                    hashed_password=get_password_hash("admin123"),
                    full_name="Administrador Principal",
                    role="admin"
                )
                db.add(admin)
            except Exception as e:
                print(f"⚠️ Error al crear admin: {e}")
            
            # Crear médico
            try:
                medico = User(
                    email="medico@clinica.com",
                    hashed_password=get_password_hash("medico123"),
                    full_name="Dr. Cesar Flores",
                    role="medico"
                )
                db.add(medico)
            except Exception as e:
                print(f"⚠️ Error al crear médico: {e}")
            
            # Crear paciente
            try:
                paciente_user = User(
                    email="paciente@clinica.com",
                    hashed_password=get_password_hash("paciente123"),
                    full_name="María González",
                    role="paciente"
                )
                db.add(paciente_user)
            except Exception as e:
                print(f"⚠️ Error al crear paciente: {e}")
            
            db.commit()
            print("✅ Usuarios por defecto creados exitosamente")
    except Exception as e:
        print(f"⚠️ Error al crear usuarios por defecto: {e}")
        import traceback
        traceback.print_exc()
        db.rollback()
    finally:
        db.close()

@app.get("/")
def root():
    """Endpoint raíz"""
    return {
        "message": "Sistema de Diagnóstico Médico - Clínica San Miguel",
        "version": "1.0.0",
        "status": "operativo",
        "author": "Flavio Cesar Flores Flores",
        "copyright": "© 2025 Flavio Cesar Flores Flores. Todos los derechos reservados."
    }

@app.get("/health")
def health_check():
    """Verificar estado del sistema"""
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

