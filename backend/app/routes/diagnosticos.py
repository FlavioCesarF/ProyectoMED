from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
import json
from app.database import get_db
from app.models import User, Diagnostico, Paciente
from app.schemas import (
    SintomaInput, DiagnosticoPrediccion, DiagnosticoCreate,
    DiagnosticoResponse
)
from app.auth import get_current_active_user
from app.ai.model_trainer import ModelTrainer

router = APIRouter(prefix="/api/diagnosticos", tags=["Diagnósticos"])

# Instancia global del entrenador de modelo
model_trainer = ModelTrainer()

@router.post("/predict", response_model=DiagnosticoPrediccion)
def predecir_enfermedad(
    sintomas: SintomaInput,
    current_user: User = Depends(get_current_active_user)
):
    """Predecir enfermedad basada en síntomas"""
    try:
        # Combinar síntomas listados y adicionales
        sintomas_completos = sintomas.sintomas.copy()
        if sintomas.sintomas_adicionales:
            sintomas_completos.append(sintomas.sintomas_adicionales)
        
        # Realizar predicción
        resultado = model_trainer.predict(sintomas_completos)
        
        return DiagnosticoPrediccion(**resultado)
    
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error al procesar la predicción: {str(e)}"
        )

@router.post("/", response_model=DiagnosticoResponse, status_code=status.HTTP_201_CREATED)
def crear_diagnostico(
    diagnostico: DiagnosticoCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Crear y guardar diagnóstico"""
    paciente_id = diagnostico.paciente_id
    
    # Si es un paciente, obtener o crear su perfil automáticamente
    if current_user.role == "paciente":
        paciente = db.query(Paciente).filter(Paciente.email == current_user.email).first()
        if not paciente:
            # Crear perfil automáticamente
            nombre_parts = current_user.full_name.split(" ", 1)
            nombre = nombre_parts[0] if len(nombre_parts) > 0 else current_user.full_name
            apellido = nombre_parts[1] if len(nombre_parts) > 1 else ""
            
            paciente = Paciente(
                nombre=nombre,
                apellido=apellido,
                email=current_user.email
            )
            db.add(paciente)
            db.commit()
            db.refresh(paciente)
        
        paciente_id = paciente.id
    else:
        # Para médicos y admin, verificar que el paciente existe
        paciente = db.query(Paciente).filter(Paciente.id == diagnostico.paciente_id).first()
        if not paciente:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Paciente no encontrado"
            )
        
        # Verificar permisos
        if current_user.role == "medico" and paciente.medico_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="No tiene acceso a este paciente"
            )
    
    # Realizar predicción
    sintomas_completos = diagnostico.sintomas.copy()
    if diagnostico.sintomas_adicionales:
        sintomas_completos.append(diagnostico.sintomas_adicionales)
    
    resultado = model_trainer.predict(sintomas_completos)
    
    # Crear diagnóstico en BD
    db_diagnostico = Diagnostico(
        paciente_id=paciente_id,
        medico_id=current_user.id if current_user.role in ["admin", "medico"] else None,
        sintomas=json.dumps(sintomas_completos),
        enfermedad_predicha=resultado["enfermedad_predicha"],
        probabilidad=resultado["probabilidad"],
        enfermedades_alternativas=json.dumps(resultado["enfermedades_alternativas"]),
        recomendaciones=resultado["recomendaciones"],
        notas_medicas=diagnostico.notas_medicas
    )
    
    db.add(db_diagnostico)
    db.commit()
    db.refresh(db_diagnostico)
    
    return db_diagnostico

@router.get("/mi-historial", response_model=List[DiagnosticoResponse])
def obtener_mi_historial(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Obtener historial de diagnósticos del paciente actual (solo pacientes)"""
    if current_user.role != "paciente":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Este endpoint solo está disponible para pacientes"
        )
    
    # Buscar perfil de paciente
    paciente = db.query(Paciente).filter(Paciente.email == current_user.email).first()
    
    if not paciente:
        # Si no tiene perfil, no tiene diagnósticos
        return []
    
    diagnosticos = db.query(Diagnostico).filter(
        Diagnostico.paciente_id == paciente.id
    ).order_by(Diagnostico.created_at.desc()).all()
    
    return diagnosticos

@router.get("/paciente/{paciente_id}", response_model=List[DiagnosticoResponse])
def obtener_diagnosticos_paciente(
    paciente_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Obtener historial de diagnósticos de un paciente"""
    # Verificar que el paciente existe
    paciente = db.query(Paciente).filter(Paciente.id == paciente_id).first()
    if not paciente:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Paciente no encontrado"
        )
    
    # Verificar permisos
    if current_user.role == "medico" and paciente.medico_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tiene acceso a este paciente"
        )
    
    diagnosticos = db.query(Diagnostico).filter(
        Diagnostico.paciente_id == paciente_id
    ).order_by(Diagnostico.created_at.desc()).all()
    
    return diagnosticos

@router.get("/", response_model=List[DiagnosticoResponse])
def listar_diagnosticos(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Listar todos los diagnósticos (con filtros según rol)"""
    query = db.query(Diagnostico)
    
    # Si es paciente, solo ver sus propios diagnósticos
    if current_user.role == "paciente":
        paciente = db.query(Paciente).filter(Paciente.email == current_user.email).first()
        if paciente:
            query = query.filter(Diagnostico.paciente_id == paciente.id)
        else:
            # Si no tiene perfil de paciente, no tiene diagnósticos
            return []
    # Si es médico, solo ver diagnósticos de sus pacientes
    elif current_user.role == "medico":
        query = query.join(Paciente).filter(Paciente.medico_id == current_user.id)
    
    diagnosticos = query.order_by(Diagnostico.created_at.desc()).offset(skip).limit(limit).all()
    
    return diagnosticos

@router.get("/{diagnostico_id}", response_model=DiagnosticoResponse)
def obtener_diagnostico(
    diagnostico_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Obtener diagnóstico por ID"""
    diagnostico = db.query(Diagnostico).filter(Diagnostico.id == diagnostico_id).first()
    
    if not diagnostico:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Diagnóstico no encontrado"
        )
    
    # Verificar permisos
    paciente = db.query(Paciente).filter(Paciente.id == diagnostico.paciente_id).first()
    if current_user.role == "medico" and paciente.medico_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tiene acceso a este diagnóstico"
        )
    
    return diagnostico

