from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database import get_db
from app.models import User, Paciente
from app.schemas import PacienteCreate, PacienteUpdate, PacienteResponse
from app.auth import get_current_active_user, require_role

router = APIRouter(prefix="/api/pacientes", tags=["Pacientes"])

@router.post("/", response_model=PacienteResponse, status_code=status.HTTP_201_CREATED)
def crear_paciente(
    paciente: PacienteCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Crear nuevo paciente (solo médicos y admin)"""
    if current_user.role not in ["admin", "medico"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Solo médicos y administradores pueden crear pacientes"
        )
    
    # Verificar si el email ya existe
    if paciente.email:
        db_paciente = db.query(Paciente).filter(Paciente.email == paciente.email).first()
        if db_paciente:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="El email ya está registrado"
            )
    
    # Verificar documento de identidad
    if paciente.documento_identidad:
        db_paciente = db.query(Paciente).filter(
            Paciente.documento_identidad == paciente.documento_identidad
        ).first()
        if db_paciente:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="El documento de identidad ya está registrado"
            )
    
    # Crear paciente
    db_paciente = Paciente(
        **paciente.dict(),
        medico_id=current_user.id if current_user.role == "medico" else None
    )
    db.add(db_paciente)
    db.commit()
    db.refresh(db_paciente)
    
    return db_paciente

@router.get("/", response_model=List[PacienteResponse])
def listar_pacientes(
    skip: int = 0,
    limit: int = 100,
    search: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Listar pacientes (con búsqueda opcional)"""
    query = db.query(Paciente)
    
    # Si es médico, solo ver sus pacientes
    if current_user.role == "medico":
        query = query.filter(Paciente.medico_id == current_user.id)
    
    # Búsqueda
    if search:
        query = query.filter(
            (Paciente.nombre.contains(search)) |
            (Paciente.apellido.contains(search)) |
            (Paciente.documento_identidad.contains(search))
        )
    
    pacientes = query.offset(skip).limit(limit).all()
    return pacientes

@router.get("/{paciente_id}", response_model=PacienteResponse)
def obtener_paciente(
    paciente_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Obtener paciente por ID"""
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
    
    return paciente

@router.put("/{paciente_id}", response_model=PacienteResponse)
def actualizar_paciente(
    paciente_id: int,
    paciente: PacienteUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Actualizar paciente (solo médicos y admin)"""
    if current_user.role not in ["admin", "medico"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Solo médicos y administradores pueden actualizar pacientes"
        )
    
    db_paciente = db.query(Paciente).filter(Paciente.id == paciente_id).first()
    
    if not db_paciente:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Paciente no encontrado"
        )
    
    # Verificar permisos
    if current_user.role == "medico" and db_paciente.medico_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tiene acceso a este paciente"
        )
    
    # Actualizar campos
    for key, value in paciente.dict(exclude_unset=True).items():
        setattr(db_paciente, key, value)
    
    db.commit()
    db.refresh(db_paciente)
    
    return db_paciente

@router.delete("/{paciente_id}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar_paciente(
    paciente_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin"]))
):
    """Eliminar paciente (solo admin)"""
    paciente = db.query(Paciente).filter(Paciente.id == paciente_id).first()
    
    if not paciente:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Paciente no encontrado"
        )
    
    db.delete(paciente)
    db.commit()
    
    return None

@router.get("/mi-perfil", response_model=PacienteResponse)
def obtener_mi_perfil_paciente(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Obtener o crear perfil de paciente para el usuario actual (solo pacientes)"""
    if current_user.role != "paciente":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Este endpoint solo está disponible para pacientes"
        )
    
    # Buscar si ya existe un perfil de paciente con el mismo email
    paciente = db.query(Paciente).filter(Paciente.email == current_user.email).first()
    
    if not paciente:
        # Crear perfil automáticamente basado en el usuario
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
    
    return paciente

