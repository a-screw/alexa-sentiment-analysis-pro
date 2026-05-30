import os
import joblib
from typing import Tuple, Any, Optional

def get_model_path(filename: str) -> str:
    """
    Returns the absolute or relative path to a model file stored in the 'models/' folder.
    """
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    models_dir = os.path.join(base_dir, "models")
    return os.path.join(models_dir, filename)

def save_ml_pipeline(model: Any, vectorizer: Any, scaler: Optional[Any] = None) -> None:
    """
    Saves the trained model, vectorizer, and optional scaler objects to the 'models/' directory.
    """
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    models_dir = os.path.join(base_dir, "models")
    os.makedirs(models_dir, exist_ok=True)
    
    joblib.dump(model, os.path.join(models_dir, "best_model.pkl"))
    joblib.dump(vectorizer, os.path.join(models_dir, "vectorizer.pkl"))
    if scaler is not None:
        joblib.dump(scaler, os.path.join(models_dir, "scaler.pkl"))

def load_ml_pipeline() -> Tuple[Any, Any, Optional[Any]]:
    """
    Loads and returns the saved best_model, vectorizer, and optional scaler.
    Raises FileNotFoundError if basic files are missing.
    """
    model_path = get_model_path("best_model.pkl")
    vectorizer_path = get_model_path("vectorizer.pkl")
    scaler_path = get_model_path("scaler.pkl")
    
    if not os.path.exists(model_path):
        raise FileNotFoundError(f"Model file not found at: {model_path}")
    if not os.path.exists(vectorizer_path):
        raise FileNotFoundError(f"Vectorizer file not found at: {vectorizer_path}")
        
    model = joblib.load(model_path)
    vectorizer = joblib.load(vectorizer_path)
    
    scaler = None
    if os.path.exists(scaler_path):
        scaler = joblib.load(scaler_path)
        
    return model, vectorizer, scaler

def validate_csv_columns(df, required_column: str = "verified_reviews") -> bool:
    """
    Validates if the correct required column is present in a pandas DataFrame.
    """
    return required_column in df.columns
