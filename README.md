# 🧠 NeuralClass: Modern GRU-Based NLP Text Classification System

[![Hugging Face Space](https://img.shields.io/badge/%F0%9F%A4%97%20Hugging%20Face-Space-blue)](https://huggingface.co/spaces/Harsh0809/gru-text-classifier)
[![License: MIT](https://img.shields.io/badge/License-MIT-purple.svg)](https://opensource.org/licenses/MIT)
[![Framework: FastAPI](https://img.shields.io/badge/Framework-FastAPI-teal.svg)](https://fastapi.tiangolo.com)
[![Engine: TensorFlow](https://img.shields.io/badge/Engine-TensorFlow--CPU-orange.svg)](https://www.tensorflow.org)

**NeuralClass** is a premium, production-quality, and highly responsive web application dashboard designed for real-time NLP text classification. The system wraps a deep learning pipeline consisting of a pre-trained **Gated Recurrent Unit (GRU) Recurrent Neural Network** model, served through a lightweight, high-performance **FastAPI** backend and styled with a breathtaking **glassmorphic dark/light dashboard** interface.

Live Demonstration Hosted on Hugging Face Spaces:  
👉 **[Harsh0809/gru-text-classifier](https://huggingface.co/spaces/Harsh0809/gru-text-classifier)**

---

## ✨ Key Features

*   **Premium Glassmorphic UI**: Sleek, modern card overlays using backdrop filters, custom typography (Outfit and Inter), and vivid gradients.
*   **Dual Light/Dark Themes**: One-click theme toggle in the sidebar with browser-setting persistence (`localStorage` state cache).
*   **Real-time Text Metrics**: Live word and character counting alongside reading-time estimators updating on every keypress.
*   **Visual Model Inference Indicator**: Shimmering skeleton loaders displaying detailed processing phases during neural forward passes.
*   **Interactive Analytics Dashboard**: Live session analytics capturing:
    *   Total text strings classified.
    *   Session-wide average model confidence score.
    *   Last predicted classification label (colored dynamic badges).
*   **In-Browser Logging Database**: Chronological logs of previous predictions, complete with timestamps and search/filter inputs.
*   **CSV Exporter & Clipboard Copier**: One-click CSV generation of logs history and customized clipboard analysis report formats.
*   **Docker Containerization**: 100% packaged container setup running optimized TensorFlow CPU resources for fast deployment.

---

## 🛠️ Technology Stack & Architecture

```mermaid
graph TD
    A[index.html / CSS / JS Frontend] -->|HTTP POST /predict| B[FastAPI Web Server]
    B -->|Preprocessing: Sequence Tokenizing| C[tokenizer.pkl]
    B -->|Sequence Padding: config.pkl| D[Max Length Config]
    C --> E[Vectorized Tokens Array]
    D --> E
    E -->|Matrix Operations| F[gru_model.keras]
    F -->|Inference Sigmoid Logits| G[Binary Probability]
    G -->|label_mapping.pkl| H[Human-Readable Badge Output]
    H -->|JSON Response| A
```

### Frontend Structure
*   **HTML5 & CSS3**: Responsive grid structures, micro-animations, keyframe pulses, and native layout wrappers.
*   **Vanilla JS**: Handles browser session states, CSV compilations, clipboards, search indexing, and asynchronous fetch controllers.

### Backend Infrastructure
*   **FastAPI & Uvicorn**: Serving as the microservice routing engine.
*   **TensorFlow & Keras**: Executes the deep learning model inference.
*   **Pickle Preprocessors**: Handles word tokenization dictionaries and configuration parameters.

---

## 📂 Project Structure

```text
├── Dockerfile              # Docker image build settings for container deployments
├── README.md               # Extensive project overview and deployment guide
├── app.py                  # API server code loading model and tokenizers
├── requirements.txt        # Python libraries required for execution
├── gru_model.keras         # Pre-trained Keras GRU recurrent neural network
├── tokenizer.pkl           # Pickled pre-processing tokenizer dictionary
├── label_mapping.pkl       # Pickled dictionary matching index digits to labels (Spam/Ham)
├── config.pkl              # Pickled file containing maximum sequence limits (maxlen)
└── static/                 # Served static frontend assets folder
    ├── index.html          # Responsive glassmorphism interface
    ├── style.css           # Custom theme colors and keyframe animations
    └── script.js           # Word counters, localStorage database, and fetch handlers
```

---

## 🚀 How to Run Locally

### Approach 1: Run with Standard Python
1.  **Clone the Repository**:
    ```bash
    git clone https://github.com/hsachan295-source/Email-Spam-Detector.git
    cd Email-Spam-Detector
    ```
2.  **Set Up a Virtual Environment & Install Dependencies**:
    ```bash
    python -m venv venv
    source venv/bin/activate  # On Windows use: venv\Scripts\activate
    pip install -r requirements.txt
    ```
3.  **Start the Server**:
    ```bash
    python app.py
    ```
4.  **Open the Web Dashboard**:
    Open your browser and navigate to **[http://localhost:7860](http://localhost:7860)**.

### Approach 2: Run with Docker
If you have Docker installed on your machine, you can run the exact cloud-container configuration locally:
1.  **Build the Docker Image**:
    ```bash
    docker build -t nlp-spam-detector .
    ```
2.  **Run the Container**:
    ```bash
    docker run -p 7860:7860 nlp-spam-detector
    ```
3.  **Access the Dashboard**:
    Open your browser and navigate to **[http://localhost:7860](http://localhost:7860)**.

---

## ☁️ Hugging Face Cloud Deployment Setup

This repository is optimized to deploy directly as a **Hugging Face Space** using the **Docker SDK**:

1.  **Hugging Face Spaces Configuration**:
    The YAML front matter in the space's `README.md` is configured as follows:
    ```yaml
    sdk: docker
    app_port: 7860
    ```
    This instructs the Hugging Face building engines to build a secure container using the custom `Dockerfile`, exposing the application on port `7860`.
2.  **Git Large File Storage (LFS)**:
    Since deep learning weights and tokenizer dictionaries (`.keras`, `.pkl`) exceed standard git file thresholds, they are configured to run via **Git LFS** in the `.gitattributes` file:
    ```text
    *.keras filter=lfs diff=lfs merge=lfs -text
    *.pkl filter=lfs diff=lfs merge=lfs -text
    ```
    This guarantees lightweight, high-speed commits and prevents repository size conflicts.
3.  **FastAPI Root Static Mounting**:
    To prevent unstyled HTML layouts under the cloud iframe rendering paths, all static assets (`style.css`, `script.js`) are mounted directly at the root `/` URL in FastAPI:
    ```python
    app.mount("/", StaticFiles(directory="static", html=True), name="static")
    ```

---

## 🛡️ License

Distributed under the **MIT License**. See `LICENSE` for more information.
