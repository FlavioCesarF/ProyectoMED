"""
Script para inicializar y entrenar el modelo de IA
Ejecutar: python init_model.py
"""
import os
import sys

# Agregar el directorio actual al path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.ai.model_trainer import ModelTrainer

def main():
    print("🤖 Inicializando entrenamiento del modelo de IA...")
    print("-" * 50)
    
    trainer = ModelTrainer()
    
    # Ruta al archivo de datos de entrenamiento (relativa al directorio del proyecto)
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    csv_path = os.path.join(base_dir, "data", "training_data.csv")
    
    if not os.path.exists(csv_path):
        print(f"❌ Error: No se encontró el archivo {csv_path}")
        print("Por favor, asegúrate de que el archivo training_data.csv existe en la carpeta data/")
        return
    
    try:
        accuracy = trainer.train(csv_path)
        print("-" * 50)
        print(f"✅ Modelo entrenado exitosamente!")
        print(f"📊 Precisión: {accuracy:.2%}")
        print(f"💾 Modelo guardado en: app/ai/model.pkl")
        print(f"💾 Vectorizador guardado en: app/ai/vectorizer.pkl")
    except Exception as e:
        print(f"❌ Error al entrenar el modelo: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    main()

