FROM python:3.11-slim

WORKDIR /app

# Ensure unbuffered stdout/stderr logging
ENV PYTHONUNBUFFERED=1
ENV HOST=0.0.0.0
ENV PORT=8000

# Copy backend files and SQLite database
COPY backend/ /app/backend/

WORKDIR /app/backend

EXPOSE 8000

CMD ["python", "server.py"]
