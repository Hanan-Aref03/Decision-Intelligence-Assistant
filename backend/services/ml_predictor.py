from pathlib import Path

import joblib
import pandas as pd

try:
    from config import get_settings
except ModuleNotFoundError as exc:
    if exc.name != "config":
        raise
    from models.config import get_settings


settings = get_settings()
MODEL_DIR = Path(__file__).resolve().parents[1] / "models"


class MLPredictor:
    def __init__(self):
        self.model = joblib.load(MODEL_DIR / "priority_model.pkl")
        self.feature_cols = joblib.load(MODEL_DIR / "engineered_features.pkl")
        # If a raw text model is added later, load its vectorizer here as well.
        print(f"Loaded ML model: {type(self.model).__name__}")

    def predict(self, text: str, features: dict):
        """Features is a dict with keys matching self.feature_cols."""
        X = pd.DataFrame([features])[self.feature_cols]
        proba = self.model.predict_proba(X)[0]
        pred = 1 if proba[1] > 0.5 else 0
        confidence = max(proba)
        return {"label": "urgent" if pred == 1 else "normal", "confidence": float(confidence)}
