FROM python:3.11-slim

# Install system dependencies if needed
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /code

# Copy requirements and install dependencies
COPY ./requirements.txt /code/requirements.txt
RUN pip install --no-cache-dir --upgrade -r /code/requirements.txt

# Copy all files into container
COPY . .

# Grant permissions to cache directory
RUN mkdir -p /.cache && chmod -R 777 /.cache

# Expose port 7860 for Hugging Face Space routing
EXPOSE 7860

# Launch FastAPI app using uvicorn on port 7860
CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "7860"]
