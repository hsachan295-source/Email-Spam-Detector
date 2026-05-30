---
title: Gru Text Classifier
emoji: 🐠
colorFrom: pink
colorTo: yellow
sdk: gradio
sdk_version: 6.15.2
python_version: '3.13'
app_file: app.py
pinned: false
license: mit
short_description: GRU based Email Spam Detection using Deep Learning
---

# NeuralClass - NLP Text Classification Space

Welcome to the deployment space of **NeuralClass**, a state-of-the-art NLP classification dashboard interface wrapping an optimized Gated Recurrent Unit (GRU) neural network.

This application is built with a custom **HTML5/CSS3/Vanilla JS** frontend that mounts directly to a high-performance **FastAPI** Python API host. It allows you to run deep learning inference in real-time, view statistical logs, search prediction history, and download analytical data.

---

## 🛠️ System Architecture

1.  **Frontend Interface**: Elegant dark/light glassmorphic UI utilizing Outfit and Inter typefaces.
2.  **API Gateway Host**: A FastAPI endpoint (`POST /predict`) routing to raw sequence processors.
3.  **Model Infrastructure**:
    *   `gru_model.keras`: TensorFlow Gated Recurrent Unit network.
    *   `tokenizer.pkl`: Pickled text word tokenizer dictionary.
    *   `label_mapping.pkl`: Maps predicted floats back to label text (e.g. `Ham` vs `Spam`).
    *   `config.pkl`: Tracks hyperparameters (e.g., maximum sequence lengths).

---

## 🚀 Getting Started

When you launch the Space, the FastAPI server mounts:
- The dashboard is accessible at `/`.
- The direct prediction endpoint is active at `/predict`.
- A Gradio application runs in the background at `/gradio` to satisfy Hugging Face hub routing requirements.

### Quick Test Inputs:
- **Ham (Safe Text)**: *"Hi! Are we still meeting for lunch today? Let me know, thanks."*
- **Spam (Promotional)**: *"Congratulations! You have won a free $1000 Walmart gift card! Click here now to claim your cash reward! Guaranteed!"*

---

## 📖 Configuration Reference
Check out the Space configuration details at the [Hugging Face Space Hub Reference](https://huggingface.co/docs/hub/spaces-config-reference).
