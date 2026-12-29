# Step 1: build the app as a website (written to /project/backend/web)
FROM node:24-slim AS web
WORKDIR /project/mobile
COPY mobile/package.json mobile/package-lock.json ./
RUN npm ci
COPY mobile ./
RUN npm run build

# Step 2: the API, which also serves that website
FROM python:3.14-slim
WORKDIR /project/backend
COPY backend/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY backend/app ./app
COPY --from=web /project/backend/web ./web

ENV ENVIRONMENT=production
# The host (for example Railway) chooses the port and passes it in PORT
CMD ["sh", "-c", "exec uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
