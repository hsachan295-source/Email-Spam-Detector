---
title: Gru Text Classifier
emoji: 🐠
colorFrom: pink
colorTo: yellow
sdk: docker
app_port: 7860
pinned: false
license: mit
short_description: GRU based Email Spam Detection using Deep Learning
---

# NeuralClass - NLP Text Classification Space

Welcome to the deployment space of **NeuralClass**, a state-of-the-art NLP classification dashboard interface wrapping an optimized Gated Recurrent Unit (GRU) neural network.

This application is containerized and hosted using a custom **HTML5/CSS3/Vanilla JS** frontend that communicates directly with a high-performance **FastAPI** Python API host. It allows you to run deep learning inference in real-time, view statistical logs, search prediction history, and download analytical data.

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

When you launch the Space:
- The custom responsive dashboard is served natively at the root `/`.
- The direct prediction endpoint is active at `/predict`.

### Quick Test Inputs:
- **Ham (Safe Text)**: *"Hi! Are we still meeting for lunch today? Let me know, thanks."*
- **Spam (Promotional)**: *"Congratulations! You have won a free $1000 Walmart gift card! Click here now to claim your cash reward! Guaranteed!"*

---

## 📖 Configuration Reference
Check out the Space configuration details at the [Hugging Face Space Hub Reference](https://huggingface.co/docs/hub/spaces-config-reference).
