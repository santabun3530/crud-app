FROM python:3.11

WORKDIR /app

COPY requirements.txt .

# 🔥 CRITICAL: Uninstall bson if it was ever installed
RUN pip uninstall -y bson || echo "bson not present, continuing..."

# Install dependencies
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "8000"]