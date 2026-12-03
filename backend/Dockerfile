# Halcer API.
#   Locally: docker compose up --build api   (see README.md)
#   Hosted (Render, Railway, Cloud Run): the host sets PORT; the API listens on it.
FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 PORT=8000
WORKDIR /srv

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app ./app

EXPOSE 8000
# Two workers so one slow request doesn't block the admin panel; proxy headers because hosts put HTTPS in front.
CMD ["sh", "-c", "exec uvicorn app.main:app --host 0.0.0.0 --port ${PORT} --workers 2 --proxy-headers --forwarded-allow-ips='*'"]
