from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.auth import require_role
from app.ai.model_trainer import ModelTrainer

router = APIRouter(prefix="/api/ai", tags=["IA"])

model_trainer = ModelTrainer()

@router.get("/ping")
def ping():
    """Verificar que el servicio de IA esté funcionando"""
    try:
        if model_trainer.load_model():
            return {
                "status": "ok",
                "message": "Servicio de IA funcionando correctamente",
                "model_loaded": True
            }
        else:
            return {
                "status": "warning",
                "message": "Servicio de IA activo pero modelo no cargado",
                "model_loaded": False
            }
    except Exception as e:
        return {
            "status": "error",
            "message": f"Error en servicio de IA: {str(e)}",
            "model_loaded": False
        }

@router.post("/train")
def entrenar_modelo(
    current_user = Depends(require_role(["admin"]))
):
    """Reentrenar el modelo de IA (solo admin)"""
    try:
        accuracy = model_trainer.train()
        return {
            "status": "success",
            "message": "Modelo entrenado exitosamente",
            "accuracy": f"{accuracy:.2%}"
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error al entrenar el modelo: {str(e)}"
        )

