# Alexa Sentiment Analysis Pro 🎙️

An end-to-end, production-grade NLP sentiment analysis platform that analyzes Amazon Alexa reviews, trains multiple model architectures (Decision Tree, Random Forest, XGBoost), and provides an elegant, interactive dashboard.

---

## 🛠️ Tech Stack & Architecture

- **Machine Learning**: Scikit-Learn, XGBoost, NLTK
- **Data Engineering**: Pandas, NumPy
- **Interactive Visuals**: Plotly
- **Backend Service**: Flask API
- **Frontend Dashboard**: Streamlit
- **Deployment Platform**: Render

---

## 📂 Project Structure

```
Alexa_Sentiment_Analysis_Pro/
│
├── app.py                # Streamlit Frontend UI Dashboard
├── api.py                # Flask Backend API Gateway
├── requirements.txt      # Python dependencies manifest
├── render.yaml           # Deployment blueprint configuration
├── README.md             # Project documentation & instructions
│
├── data/
│   └── amazon_alexa.tsv  # Alexa reviews training dataset
│
├── models/
│   ├── best_model.pkl    # Best serialized classifier model
│   └── vectorizer.pkl    # Fits standard textual token count representations
│
├── notebooks/
│   └── model_training.ipynb  # Comprehensive model validation metrics notebook
│
└── utils/
    ├── preprocessing.py  # NLP clean, token stem, and filter workflows
    └── helper.py         # Pipeline load/save IO logic
```

---

## ⚡ Quickstart Guide

### 1. Prerequisite Installations
Ensure you have Python 3.11+ installed. Clone or copy this directory root workspace, then run:

```bash
pip install -r requirements.txt
```

### 2. Local Model Preparation
To train the classifiers or generate serialized model files from scratch, you can either trigger the local auto-loader mechanism inside the app or run the Jupyter notebook. To train automatically on startup:

Just run the Streamlit app or Flask API—if files are missing, the pipeline will fit, split, select, and store the best-performing estimator model (`best_model.pkl`) automatically inside the `models/` directory!

### 3. Run the Backend API
Start your high-performance Flask microservice:

```bash
python api.py
```
The API starts on `http://localhost:5000` with the following active endpoints:
- `GET /health` : High accuracy pipeline health metrics
- `POST /predict` : Single review sentiment token inference
- `POST /predict-bulk` : Multi-row reviews list validation

### 4. Run the Streamlit Dashboard
Launch the reactive Streamlit analytics UI:

```bash
streamlit run app.py
```
The interactive frontend launches on `http://localhost:8501`.

---

## 🚀 Deployment Instructions for Render

Deploying this multi-service workspace on Render is exceptionally straightforward:

1. **Push your code to a GitHub Repository** (ensure `api.py`, `app.py`, `render.yaml`, `data/`, and `requirements.txt` are tracked).
2. Go to your **Render Dashboard** (https://dashboard.render.com).
3. Click **New** -> **Blueprint Route** (or Infrastructure YAML).
4. Select your connected GitHub repository containing the files.
5. Render will parse `/render.yaml` automatically, provisioning:
   - **`alexa-sentiment-api`**: The backend Flask API.
   - **`alexa-sentiment-ui`**: The Streamlit user-facing reporting dashboard.
6. Once deployed, the Streamlit app will automatically interface with your live Flask API!
