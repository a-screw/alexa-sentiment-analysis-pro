# 🎙️ Alexa Review Sentiment Analyzer

An end-to-end NLP and Machine Learning application that analyzes Amazon Alexa customer reviews and predicts sentiment (Positive or Negative). The project includes a Flask API backend, an interactive Streamlit dashboard, analytics visualizations, and bulk CSV sentiment analysis capabilities.

---

## 🚀 Features

* Single review sentiment prediction
* Bulk CSV sentiment analysis
* Interactive analytics dashboard
* Real-time sentiment distribution visualizations
* NLP preprocessing pipeline using NLTK
* Machine learning model training and evaluation
* REST API for prediction services
* Render-ready deployment configuration

---

## 🛠️ Tech Stack

### Machine Learning & NLP

* Scikit-Learn
* XGBoost
* NLTK
* Pandas
* NumPy

### Backend

* Flask
* REST API

### Frontend & Visualization

* Streamlit
* Plotly

### Deployment

* Render
* GitHub

---

## 📂 Project Structure

```text
Alexa-Sentiment-Analysis-Pro/
│
├── app.py                 # Streamlit Dashboard
├── api.py                 # Flask Backend API
├── train_pipeline.py      # Model training pipeline
├── requirements.txt
├── render.yaml
│
├── data/
│   └── amazon_alexa.tsv
│
├── models/
│   ├── best_model.pkl
│   └── vectorizer.pkl
│
├── notebooks/
│   └── model_training.ipynb
│
└── utils/
    ├── preprocessing.py
    └── helper.py
```

---

## 🧠 Machine Learning Pipeline

1. Load Amazon Alexa review dataset
2. Clean and preprocess text data
3. Remove stopwords and apply stemming
4. Convert text into numerical features
5. Train and evaluate multiple classifiers:

   * Decision Tree
   * Random Forest
   * XGBoost
6. Select the best-performing model
7. Serialize model artifacts for deployment

---

## ⚙️ Local Setup

### Clone Repository

```bash
git clone https://github.com/a-screw/alexa-sentiment-analysis-pro.git
cd alexa-sentiment-analysis-pro
```

### Create Virtual Environment

```bash
python -m venv venv
```

### Activate Environment

Windows:

```bash
venv\Scripts\activate
```

### Install Dependencies

```bash
pip install -r requirements.txt
```

---

## 🏋️ Train Model

Generate model artifacts:

```bash
python train_pipeline.py
```

This creates:

```text
models/best_model.pkl
models/vectorizer.pkl
```

---

## 🔌 Run Backend API

```bash
python api.py
```

Available Endpoints:

```text
GET  /health
POST /predict
POST /predict-bulk
```

Default URL:

```text
http://localhost:5000
```

---

## 📊 Run Streamlit Dashboard

```bash
streamlit run app.py
```

Default URL:

```text
http://localhost:8501
```

---

## 🚀 Deployment

The project is configured for deployment on Render using the included `render.yaml` file.

Deployment consists of:

* Flask API Service
* Streamlit Dashboard Service

After deployment, the frontend dashboard communicates with the hosted backend API automatically.

---

## 📸 Application Screenshots

Add screenshots here:

* Dashboard Overview
* Single Review Prediction
* Bulk CSV Analysis
* Analytics Dashboard
* Model Performance Page

---

## 🔮 Future Improvements

* TF-IDF based feature engineering
* Logistic Regression sentiment model
* Transformer-based sentiment analysis (BERT)
* Advanced confidence calibration
* Real-time review monitoring

---

## 👨‍💻 Author

Ashwani Kumar Jha

Machine Learning • AI Applications • Full Stack Development
