FROM python:3.12-slim
RUN apt-get update && apt-get install -y --no-install-recommends build-essential cmake libgomp1 && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY model_runtime.py app.py index.html agent.py workspace.py memory.py research.py verify.py test_workspace.py test_verify.py test_model_runtime.py ./
RUN python -m unittest test_workspace test_verify test_model_runtime
RUN useradd -m -u 10001 nexus && mkdir /data && chown nexus:nexus /data
USER nexus
ENV NEXUS_DB=/data/nexus.db
EXPOSE 8000
CMD ["uvicorn","app:app","--host","0.0.0.0","--port","8000","--workers","1"]
