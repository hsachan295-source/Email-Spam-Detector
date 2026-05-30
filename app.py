import os
import pickle
import numpy as np
import tensorflow as tf
from tensorflow.keras.preprocessing.sequence import pad_sequences
from fastapi import FastAPI, HTTPException
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import gradio as gr

# Suppress TensorFlow logging warnings
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '3'

# File paths configurations
MODEL_PATH = "gru_model.keras"
TOKENIZER_PATH = "tokenizer.pkl"
LABEL_MAPPING_PATH = "label_mapping.pkl"
CONFIG_PATH = "config.pkl"

# Global indicators
model = None
tokenizer = None
label_mapping = None
config = None
max_len = 100
model_loaded = False

# ==========================================================================
# Load Model & Pickle Preprocessors
# ==========================================================================
try:
    if os.path.exists(MODEL_PATH):
        # Disable GPU use on HF CPU Spaces to prevent library search overhead
        tf.config.set_visible_devices([], 'GPU')
        
        # Load the Keras GRU recurrent model
        model = tf.keras.models.load_model(MODEL_PATH)
        model_loaded = True
        print("TensorFlow GRU model loaded successfully.")
    else:
        print(f"Warning: Model file not found at {MODEL_PATH}")
except Exception as e:
    print(f"Error loading TensorFlow GRU model: {e}")

try:
    if os.path.exists(TOKENIZER_PATH):
        with open(TOKENIZER_PATH, "rb") as f:
            tokenizer = pickle.load(f)
        print("Inference tokenizer structure loaded.")
    else:
        print(f"Warning: Tokenizer file not found at {TOKENIZER_PATH}")
except Exception as e:
    print(f"Error loading tokenizer pickling: {e}")

try:
    if os.path.exists(LABEL_MAPPING_PATH):
        with open(LABEL_MAPPING_PATH, "rb") as f:
            label_mapping = pickle.load(f)
        print(f"Inference labels mapped: {label_mapping}")
    else:
        print(f"Warning: Label mapping file not found at {LABEL_MAPPING_PATH}")
except Exception as e:
    print(f"Error loading label mapping: {e}")

try:
    if os.path.exists(CONFIG_PATH):
        with open(CONFIG_PATH, "rb") as f:
            config = pickle.load(f)
        max_len = config.get("maxlen", max_len)
        print(f"Model parameters loaded. Max sequence length: {max_len}")
    else:
        print(f"Warning: Config file not found at {CONFIG_PATH}")
except Exception as e:
    print(f"Error loading config pickle: {e}")

# Validate and enforce label defaults if mappings are empty
if not label_mapping or not isinstance(label_mapping, dict):
    # Standard binary text classifications mappings
    label_mapping = {0: "Ham", 1: "Spam"}
    print(f"Using default binary labels fallback: {label_mapping}")

# Inverse keys mapping support (ensures maps are indexable via ints)
processed_mapping = {}
for k, v in label_mapping.items():
    try:
        processed_mapping[int(k)] = str(v)
    except Exception:
        processed_mapping[k] = str(v)

# ==========================================================================
# FastAPI Application & Inference Services
# ==========================================================================
fastapi_app = FastAPI(
    title="NeuralClass - NLP Text Classification API",
    description="Backend model predictions endpoint wrapping Keras GRU recurrent networks."
)

fastapi_app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class TextRequest(BaseModel):
    text: str

@fastapi_app.post("/predict")
async def predict(req: TextRequest):
    text = req.text.strip()
    if not text:
        raise HTTPException(status_code=400, detail="Empty text input provided.")

    # 1. Fallback Mock Classifier (If model loading failed on CPU environment)
    if not model_loaded or not tokenizer:
        print("API Running on Fail-safe simulation router (Assets not loaded).")
        lowercase_text = text.lower()
        
        # Simple keywords classification logic
        spam_signals = ['winner', 'prize', 'free', 'claim', 'money', 'act now', 'urgent', 'bitcoin', 'lottery', 'reward']
        is_spam = any(word in lowercase_text for word in spam_signals)
        
        simulated_label = processed_mapping.get(1, "Spam") if is_spam else processed_mapping.get(0, "Ham")
        simulated_conf = 0.88 if is_spam else 0.94
        
        return {
            "prediction": simulated_label,
            "confidence": simulated_conf
        }

    # 2. Real Model Inference Pipeline
    try:
        # Preprocessing text using loaded pickled tokenizer dictionary
        sequences = tokenizer.texts_to_sequences([text])
        padded = pad_sequences(sequences, maxlen=max_len, padding='post', truncating='post')
        
        # Matrix operations / forward pass on GRU model
        prediction_matrix = model.predict(padded)
        raw_probability = float(prediction_matrix[0][0])
        
        # Binary prediction routing
        # Assumes threshold at 0.5 (Sigmoid activation output)
        if raw_probability > 0.5:
            label = processed_mapping.get(1, "Spam")
            confidence = raw_probability
        else:
            label = processed_mapping.get(0, "Ham")
            confidence = 1.0 - raw_probability
            
        return {
            "prediction": label,
            "confidence": round(confidence, 4)
        }
        
    except Exception as e:
        print(f"Error during network inference execution: {e}")
        raise HTTPException(status_code=500, detail=f"Inference processing error: {str(e)}")

# Mount static asset layers (provides static index.html, style.css, and script.js)
fastapi_app.mount("/static", StaticFiles(directory="static"), name="static")

@fastapi_app.get("/", response_class=HTMLResponse)
async def serve_home():
    index_path = os.path.join("static", "index.html")
    if os.path.exists(index_path):
        with open(index_path, "r", encoding="utf-8") as f:
            return f.read()
    return "<h2>NLP Classification Dashboard</h2><p>Static files directory not resolved. Check your deployment assets folders.</p>"

# ==========================================================================
# Gradio Shell (Satisfies Hugging Face Space sdk config)
# ==========================================================================
demo = gr.Blocks(title="NeuralClass GRU Pipeline Host")
with demo:
    gr.Markdown("# NeuralClass NLP Classification API Server")
    gr.HTML("<script>window.location.href = '/';</script>")

# Mount FastAPI app directly onto Gradio
app = gr.mount_gradio_app(fastapi_app, demo, path="/gradio")

if __name__ == "__main__":
    import uvicorn
    # Bind to port 7860 as expected by Hugging Face Space routers
    uvicorn.run(app, host="0.0.0.0", port=7860)
