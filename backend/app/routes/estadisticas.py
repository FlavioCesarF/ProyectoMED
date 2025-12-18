from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func, extract
from datetime import datetime, timedelta
from typing import List, Dict
from app.database import get_db
from app.models import User, Paciente, Diagnostico
from app.schemas import EstadisticasResponse
from app.auth import require_role
import json

router = APIRouter(prefix="/api/estadisticas", tags=["Estadísticas"])

@router.get("/", response_model=EstadisticasResponse)
def obtener_estadisticas(
    db: Session = Depends(get_db),
    current_user = Depends(require_role(["admin"]))
):
    """Obtener estadísticas generales del sistema (solo admin)"""
    
    # Total de pacientes
    total_pacientes = db.query(Paciente).count()
    
    # Total de diagnósticos
    total_diagnosticos = db.query(Diagnostico).count()
    
    # Total de usuarios
    total_usuarios = db.query(User).count()
    
    # Enfermedades más comunes
    enfermedades_query = db.query(
        Diagnostico.enfermedad_predicha,
        func.count(Diagnostico.id).label('cantidad')
    ).group_by(Diagnostico.enfermedad_predicha).order_by(
        func.count(Diagnostico.id).desc()
    ).limit(10).all()
    
    enfermedades_mas_comunes = [
        {"enfermedad": enfermedad, "cantidad": cantidad}
        for enfermedad, cantidad in enfermedades_query
    ]
    
    # Diagnósticos por mes (últimos 6 meses)
    seis_meses_atras = datetime.now() - timedelta(days=180)
    diagnosticos_por_mes = db.query(
        extract('year', Diagnostico.created_at).label('año'),
        extract('month', Diagnostico.created_at).label('mes'),
        func.count(Diagnostico.id).label('cantidad')
    ).filter(
        Diagnostico.created_at >= seis_meses_atras
    ).group_by(
        extract('year', Diagnostico.created_at),
        extract('month', Diagnostico.created_at)
    ).order_by(
        extract('year', Diagnostico.created_at).desc(),
        extract('month', Diagnostico.created_at).desc()
    ).all()
    
    diagnosticos_mensuales = [
        {
            "mes": f"{int(año)}-{int(mes):02d}",
            "cantidad": cantidad
        }
        for año, mes, cantidad in diagnosticos_por_mes
    ]
    
    return EstadisticasResponse(
        total_pacientes=total_pacientes,
        total_diagnosticos=total_diagnosticos,
        total_usuarios=total_usuarios,
        enfermedades_mas_comunes=enfermedades_mas_comunes,
        diagnosticos_por_mes=diagnosticos_mensuales
    )

