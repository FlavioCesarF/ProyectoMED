import pandas as pd
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report
import joblib
import os
import json

class ModelTrainer:
    """Clase para entrenar y gestionar el modelo de IA"""
    
    def __init__(self):
        self.vectorizer = TfidfVectorizer(max_features=500, ngram_range=(1, 2))
        self.model = RandomForestClassifier(n_estimators=100, random_state=42)
        # Rutas relativas al directorio backend
        script_dir = os.path.dirname(os.path.abspath(__file__))
        self.model_path = os.path.join(script_dir, "model.pkl")
        self.vectorizer_path = os.path.join(script_dir, "vectorizer.pkl")
        self.disease_info_path = os.path.join(script_dir, "disease_info.json")
        
    def load_training_data(self, csv_path):
        """Cargar datos de entrenamiento desde CSV"""
        df = pd.read_csv(csv_path)
        return df
    
    def train(self, csv_path=None):
        """Entrenar el modelo con datos de entrenamiento"""
        if csv_path is None:
            # Buscar el archivo relativo al directorio del proyecto
            script_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
            csv_path = os.path.join(script_dir, "data", "training_data.csv")
        
        # Cargar datos
        df = self.load_training_data(csv_path)
        
        # Preparar datos
        X = df['sintomas'].values
        y = df['enfermedad'].values
        
        # Vectorizar síntomas
        X_vectorized = self.vectorizer.fit_transform(X)
        
        # Dividir en entrenamiento y prueba
        X_train, X_test, y_train, y_test = train_test_split(
            X_vectorized, y, test_size=0.2, random_state=42
        )
        
        # Entrenar modelo
        self.model.fit(X_train, y_train)
        
        # Evaluar
        y_pred = self.model.predict(X_test)
        accuracy = accuracy_score(y_test, y_pred)
        
        print(f"Precisión del modelo: {accuracy:.2%}")
        print("\nReporte de clasificación:")
        print(classification_report(y_test, y_pred, zero_division=0))
        
        # Guardar modelo y vectorizador
        os.makedirs(os.path.dirname(self.model_path), exist_ok=True)
        joblib.dump(self.model, self.model_path)
        joblib.dump(self.vectorizer, self.vectorizer_path)
        
        return accuracy
    
    def load_model(self):
        """Cargar modelo y vectorizador guardados"""
        if os.path.exists(self.model_path) and os.path.exists(self.vectorizer_path):
            self.model = joblib.load(self.model_path)
            self.vectorizer = joblib.load(self.vectorizer_path)
            return True
        return False
    
    def predict(self, sintomas_list):
        """Predecir enfermedad basada en síntomas"""
        if not self.load_model():
            raise Exception("Modelo no encontrado. Por favor, entrena el modelo primero.")
        
        # Convertir lista de síntomas a string
        sintomas_text = " ".join(sintomas_list)
        
        # Vectorizar
        sintomas_vector = self.vectorizer.transform([sintomas_text])
        
        # Predecir
        enfermedad_predicha = self.model.predict(sintomas_vector)[0]
        
        # Obtener probabilidades
        probabilidades = self.model.predict_proba(sintomas_vector)[0]
        clases = self.model.classes_
        
        # Obtener top 5 enfermedades
        top_indices = np.argsort(probabilidades)[::-1][:5]
        enfermedades_alternativas = []
        
        for idx in top_indices:
            if clases[idx] != enfermedad_predicha:
                enfermedades_alternativas.append({
                    "enfermedad": clases[idx],
                    "probabilidad": float(probabilidades[idx] * 100)
                })
        
        # Probabilidad de la enfermedad predicha
        prob_predicha = float(probabilidades[np.where(clases == enfermedad_predicha)[0][0]] * 100)
        
        # Obtener recomendaciones
        recomendaciones = self._get_recommendations(enfermedad_predicha)
        explicacion = self._get_explanation(enfermedad_predicha, prob_predicha)
        
        return {
            "enfermedad_predicha": enfermedad_predicha,
            "probabilidad": prob_predicha,
            "enfermedades_alternativas": enfermedades_alternativas[:3],  # Top 3 alternativas
            "recomendaciones": recomendaciones,
            "explicacion": explicacion
        }
    
    def _get_recommendations(self, enfermedad):
        """Obtener recomendaciones basadas en la enfermedad"""
        recomendaciones_generales = {
            "Gripe": "Descanso, hidratación adecuada, medicamentos para la fiebre si es necesario. Consultar médico si los síntomas persisten más de 7 días.",
            "Resfriado común": "Descanso, líquidos calientes, descongestionantes nasales. Evitar contacto cercano con otras personas.",
            "Dolor de cabeza": "Reposo en lugar oscuro y silencioso, hidratación, analgésicos suaves. Si persiste, consultar médico.",
            "Faringitis": "Gargarismos con agua salada, pastillas para la garganta, hidratación. Evitar alimentos irritantes.",
            "Bronquitis": "Descanso, mucha hidratación, humidificador. Evitar fumar. Consultar médico si hay dificultad para respirar.",
            "Sinusitis": "Irrigación nasal, descongestionantes, compresas calientes. Consultar médico si persiste más de 10 días.",
            "Gastritis": "Dieta blanda, evitar alimentos picantes y ácidos, antiácidos. Consultar médico si persiste.",
            "Migraña": "Reposo en lugar oscuro, analgésicos específicos, evitar desencadenantes. Consultar neurólogo si es frecuente.",
            "Dermatitis": "Evitar rascarse, cremas hidratantes, identificar alérgenos. Consultar dermatólogo si empeora.",
            "Conjuntivitis": "Limpieza de ojos, gotas lubricantes, evitar contacto. Consultar oftalmólogo si es bacteriana."
        }
        
        return recomendaciones_generales.get(
            enfermedad,
            "Consulte con un médico para obtener recomendaciones específicas según su caso."
        )
    
    def _get_explanation(self, enfermedad, probabilidad):
        """Generar explicación del diagnóstico"""
        if probabilidad >= 80:
            confianza = "alta"
        elif probabilidad >= 60:
            confianza = "moderada"
        else:
            confianza = "baja"
        
        return f"Basado en los síntomas proporcionados, el sistema ha identificado '{enfermedad}' con una confianza {confianza} ({probabilidad:.1f}%). Este es un diagnóstico preliminar y debe ser confirmado por un profesional médico."

