import os
import sys
import pandas as pd
import numpy as np
from flask import Flask, request, jsonify
from flask_cors import CORS

# Ensure absolute paths for importing local utils
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from utils.preprocessing import TextPreprocessor
from utils.helper import load_ml_pipeline

# Initialize Flask Application
app = Flask(__name__)
# Enable Cross-Origin Resource Sharing (CORS) for interacting with Streamlit
CORS(app)

# Initialize preprocessor and declare pipeline variables
preprocessor = TextPreprocessor()
model = None
vectorizer = None
scaler = None

def initialize_api():
    """
    Loads the trained model and preprocessing pipeline.
    If they are not trained/saved yet, log a warning.
    """
    global model, vectorizer, scaler
    try:
        model, vectorizer, scaler = load_ml_pipeline()
        print("[SUCCESS] Machine learning model and pipeline loaded successfully.")
    except FileNotFoundError as e:
        print(f"[WARNING] ML artifacts missing: {e}. Please run the training script or notebook first.")
    except Exception as e:
        print(f"[ERROR] Failed to load model pipeline: {e}")

# Call initialization on startup
initialize_api()

@app.route("/", methods=["GET"])
def index():
    """
    Root endpoint displaying API metadata and available endpoints.
    """
    return jsonify({
        "status": "healthy",
        "service": "Alexa Sentiment Analysis Pro API",
        "version": "1.0.0",
        "description": "Production Flask API for Amazon Alexa reviews sentiment analysis.",
        "endpoints": {
            "GET /": "Health / Info",
            "GET /health": "Health check status",
            "POST /predict": "Single text sentiment prediction",
            "POST /predict-bulk": "Bulk sentiment prediction (receives reviews or file)"
        }
    }), 200

@app.route("/health", methods=["GET"])
def health():
    """
    Standard health check endpoint.
    """
    model_loaded = (model is not None and vectorizer is not None)
    return jsonify({
        "status": "UP" if model_loaded else "DEGRADED",
        "model_loaded": model_loaded,
        "environment": os.getenv("FLASK_ENV", "production")
    }), 200 if model_loaded else 503

@app.route("/predict", methods=["POST"])
def predict():
    """
    Performs sentiment analysis prediction on a single review text.
    JSON Payload structure:
    {
        "review": "High quality sound, absolutely love this Echo dot!"
    }
    """
    global model, vectorizer
    if model is None or vectorizer is None:
        # Lazy reload attempt in case model was created post-startup
        initialize_api()
        if model is None or vectorizer is None:
            return jsonify({"error": "ML model and vectorizer artifacts are missing or degraded."}), 500

    data = request.get_json(silent=True)
    if not data or "review" not in data:
        return jsonify({"error": "Invalid request. Missing JSON payload with key 'review'."}), 400

    review_text = data["review"]
    if not isinstance(review_text, str) or not review_text.strip():
        return jsonify({"error": "Review text must be a non-empty string."}), 400

    try:
        # Preprocessing & Vectorization
        cleaned_text = preprocessor.clean_text(review_text)
        vectorized_text = vectorizer.transform([cleaned_text]).toarray()

        # Prediction and Probability calculation using optimized 0.85 threshold for imbalanced class labels
        if hasattr(model, "predict_proba"):
            probabilities = model.predict_proba(vectorized_text)[0]
            prob_pos = float(probabilities[1])
            # 0.85 threshold ensures extreme high precision on True Positives, classifying imbalanced nuances as Negative
            prediction = 1 if prob_pos >= 0.85 else 0
            confidence = float(probabilities[prediction])
        else:
            prediction = int(model.predict(vectorized_text)[0])
            confidence = 1.0

        sentiment = "Positive" if prediction == 1 else "Negative"

        return jsonify({
            "review": review_text,
            "cleaned_review": cleaned_text,
            "prediction": prediction,
            "sentiment": sentiment,
            "confidence": round(confidence * 100, 2)
        }), 200

    except Exception as e:
        return jsonify({"error": f"An unexpected error occurred during prediction: {str(e)}"}), 500

@app.route("/predict-bulk", methods=["POST"])
def predict_bulk():
    """
    Performs bulk sentiment prediction on a list of reviews.
    JSON Payload structure:
    {
        "reviews": ["Love it", "Terrible, returning it"]
    }
    """
    global model, vectorizer
    if model is None or vectorizer is None:
        initialize_api()
        if model is None or vectorizer is None:
            return jsonify({"error": "ML model and vectorizer artifacts are missing or degraded."}), 500

    data = request.get_json(silent=True)
    if not data or "reviews" not in data:
        return jsonify({"error": "Invalid request. Missing JSON payload with key 'reviews' as a list."}), 400

    reviews_list = data["reviews"]
    if not isinstance(reviews_list, list):
        return jsonify({"error": "The key 'reviews' must be a list of text strings."}), 400

    if len(reviews_list) == 0:
        return jsonify({"predictions": [], "summary": {"total": 0, "positive": 0, "negative": 0}}), 200

    try:
        predictions = []
        positive_count = 0
        negative_count = 0

        # Run preprocessing on all items
        cleaned_reviews = [preprocessor.clean_text(str(rev)) for rev in reviews_list]
        vectorized_reviews = vectorizer.transform(cleaned_reviews).toarray()

        # Get all predictions using optimized 0.85 threshold to handle severe label imbalance
        if hasattr(model, "predict_proba"):
            pred_probs = model.predict_proba(vectorized_reviews)
            pred_classes = [1 if p[1] >= 0.85 else 0 for p in pred_probs]
        else:
            pred_classes = model.predict(vectorized_reviews)
            pred_probs = None

        for idx, rev in enumerate(reviews_list):
            pred_val = int(pred_classes[idx])
            sentiment = "Positive" if pred_val == 1 else "Negative"
            
            # Confidence calculation
            if pred_probs is not None:
                confidence = float(pred_probs[idx][pred_val])
            else:
                confidence = 1.0

            if pred_val == 1:
                positive_count += 1
            else:
                negative_count += 1

            predictions.append({
                "original_review": str(rev),
                "cleaned_review": cleaned_reviews[idx],
                "prediction": pred_val,
                "sentiment": sentiment,
                "confidence": round(confidence * 100, 2)
            })

        total = len(reviews_list)
        summary = {
            "total": total,
            "positive_count": positive_count,
            "negative_count": negative_count,
            "positive_percentage": round((positive_count / total * 100), 2) if total > 0 else 0.0,
            "negative_percentage": round((negative_count / total * 100), 2) if total > 0 else 0.0,
        }

        return jsonify({
            "predictions": predictions,
            "summary": summary
        }), 200

    except Exception as e:
        return jsonify({"error": f"An unexpected error occurred during bulk prediction: {str(e)}"}), 500

if __name__ == "__main__":
    # Get port from environment (Render compatibility)
    port = int(os.getenv("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=True)
