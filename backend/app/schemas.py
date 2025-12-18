from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

# Schemas de Usuario
class UserBase(BaseModel):
    email: EmailStr
    full_name: str
    role: str

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(UserBase):
    id: int
    is_active: bool
    created_at: datetime
    
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse

# Schemas de Paciente
class PacienteBase(BaseModel):
    nombre: str
    apellido: str
    fecha_nacimiento: Optional[str] = None
    genero: Optional[str] = None
    telefono: Optional[str] = None
    direccion: Optional[str] = None
    email: Optional[EmailStr] = None
    documento_identidad: Optional[str] = None

class PacienteCreate(PacienteBase):
    pass

class PacienteUpdate(PacienteBase):
    pass

class PacienteResponse(PacienteBase):
    id: int
    medico_id: Optional[int] = None
    created_at: datetime
    
    class Config:
        from_attributes = True

# Schemas de Diagnóstico
class SintomaInput(BaseModel):
    sintomas: List[str]
    sintomas_adicionales: Optional[str] = None

class EnfermedadAlternativa(BaseModel):
    enfermedad: str
    probabilidad: float

class DiagnosticoPrediccion(BaseModel):
    enfermedad_predicha: str
    probabilidad: float
    enfermedades_alternativas: List[EnfermedadAlternativa]
    recomendaciones: str
    explicacion: str

class DiagnosticoCreate(BaseModel):
    paciente_id: int
    sintomas: List[str]
    sintomas_adicionales: Optional[str] = None
    notas_medicas: Optional[str] = None

class DiagnosticoResponse(BaseModel):
    id: int
    paciente_id: int
    medico_id: Optional[int]
    sintomas: str
    enfermedad_predicha: str
    probabilidad: float
    enfermedades_alternativas: Optional[str]
    recomendaciones: Optional[str]
    notas_medicas: Optional[str]
    created_at: datetime
    
    class Config:
        from_attributes = True

# Schemas de Estadísticas
class EstadisticasResponse(BaseModel):
    total_pacientes: int
    total_diagnosticos: int
    total_usuarios: int
    enfermedades_mas_comunes: List[dict]
    diagnosticos_por_mes: List[dict]

