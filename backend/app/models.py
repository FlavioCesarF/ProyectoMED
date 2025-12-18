from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Text, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base

class User(Base):
    """Modelo de usuario del sistema"""
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String, nullable=False)
    role = Column(String, nullable=False)  # admin, medico, paciente
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relaciones
    pacientes = relationship("Paciente", back_populates="medico", foreign_keys="Paciente.medico_id")
    diagnosticos = relationship("Diagnostico", back_populates="medico")

class Paciente(Base):
    """Modelo de paciente"""
    __tablename__ = "pacientes"
    
    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String, nullable=False)
    apellido = Column(String, nullable=False)
    fecha_nacimiento = Column(String)  # Formato: YYYY-MM-DD
    genero = Column(String)  # M, F, Otro
    telefono = Column(String)
    direccion = Column(Text)
    email = Column(String, unique=True, index=True)
    documento_identidad = Column(String, unique=True, index=True)
    medico_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relaciones
    medico = relationship("User", back_populates="pacientes", foreign_keys=[medico_id])
    diagnosticos = relationship("Diagnostico", back_populates="paciente", cascade="all, delete-orphan")

class Diagnostico(Base):
    """Modelo de diagnóstico realizado"""
    __tablename__ = "diagnosticos"
    
    id = Column(Integer, primary_key=True, index=True)
    paciente_id = Column(Integer, ForeignKey("pacientes.id"), nullable=False)
    medico_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    sintomas = Column(Text, nullable=False)  # JSON string de síntomas
    enfermedad_predicha = Column(String, nullable=False)
    probabilidad = Column(Float, nullable=False)
    enfermedades_alternativas = Column(Text)  # JSON string
    recomendaciones = Column(Text)
    notas_medicas = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relaciones
    paciente = relationship("Paciente", back_populates="diagnosticos")
    medico = relationship("User", back_populates="diagnosticos")

