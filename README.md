# Decision‑Intelligence Assistant

> A full‑stack AI assistant that answers customer support questions with RAG, predicts ticket priority using both an ML model and an LLM, and compares them side‑by‑side – including accuracy, latency, and cost.

## 🧠 The Problem We Solve

You have 10,000 support tickets per hour.  
- An ML model predicts urgency in **2ms for $0**.  
- An LLM does it in **800ms for $0.001** but is more accurate.  

Which one should you deploy? This system lets you **see the trade‑off live** and defend your decision.

## 🚀 Features

- **Dual answers** – With RAG (retrieval‑augmented) vs. without RAG  
- **Two priority predictors** – Trained ML classifier vs. LLM zero‑shot  
- **Live comparison** – Latency, cost, and confidence side‑by‑side  
- **Source panel** – Retrieved tickets with similarity scores  
- **Full logging** – Every query, result, and metric is saved  
- **One‑command startup** – `docker compose up --build`

## 🏗 Architecture

```
User → React Frontend (port 3000) → FastAPI Backend (port 8000)
                                          ↓
                              ChromaDB (vector store)
                                          ↓
                              OpenAI / Gemini API (LLM)
```

- **Frontend** – React + Tailwind CSS, responsive dashboard  
- **Backend** – FastAPI, routers, services, Pydantic schemas  
- **Vector store** – ChromaDB (persistent, in‑process)  
- **ML model** – Random Forest trained on engineered features  
- **LLM** – Gemini 2.0 Flash (free tier) or OpenAI (optional)

## 📋 Prerequisites

- [Docker](https://docs.docker.com/get-docker/) and Docker Compose  
- [uv](https://docs.astral.sh/uv/) (optional, for local development without Docker)  
- A [Gemini API key](https://aistudio.google.com/app/apikey) (free, 250 requests/day)

## ⚙️ Setup (5 minutes)

### 1. Clone the repository
```bash
git clone https://github.com/your-username/decision-assistant.git
cd decision-assistant
```

### 2. Environment variables
Copy the example file and add your API key:
```bash
cp .env.example .env
```
Edit `.env` and set:
```ini
GEMINI_API_KEY=your_free_api_key_here
MODEL_NAME=gemini-2.0-flash-exp
```

### 3. Prepare the vector store (one‑time)
The vector store contains embeddings of past support tickets.  
If you have the labeled CSV (`data/inbound_labeled.csv`), build it with:
```bash
cd backend
uv run python -m services.embedding_builder
cd ..
```
Or let Docker do it on first run (the volume will persist).

### 4. Run the full stack
```bash
docker compose up --build
```

That’s it. Open [http://localhost:3000](http://localhost:3000) and start typing.

## 🧪 Testing the API directly

```bash
curl -X POST "http://localhost:8000/api/query?query=My%20payment%20failed%20twice"
```

Interactive docs: [http://localhost:8000/docs](http://localhost:8000/docs)

## 📁 Project Structure

```
decision-assistant/
├── backend/
│   ├── Dockerfile
│   ├── pyproject.toml          # Python dependencies (uv)
│   ├── main.py                 # FastAPI app
│   ├── config.py               # Pydantic settings
│   ├── routers/                # API endpoints
│   ├── services/               # LLM, retriever, ML predictor
│   ├── schemas/                # Pydantic models
│   ├── utils/                  # cost tracker, feature extractor
│   └── models/                 # trained .pkl files
├── frontend/
│   ├── Dockerfile
│   ├── package.json
│   ├── src/                    # React components
│   └── nginx.conf
├── data/                       # CSV dataset (mounted)
├── vector_store/               # ChromaDB persistence (volume)
├── logs/                       # JSON query logs (volume)
├── .env                        # secrets (never commit)
├── .env.example
├── docker-compose.yml
└── README.md
```

## 🔧 Local Development (without Docker)

1. **Backend**
   ```bash
   cd backend
   uv sync
   uv run uvicorn main:app --reload --port 8000
   ```

2. **Frontend**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

3. **Vector store** (once)
   ```bash
   cd backend
   uv run python -m services.embedding_builder
   ```

## 🧠 How It Works (for reviewers)

### Two comparisons built into every request

| Comparison | What it shows |
|------------|----------------|
| **RAG vs. non‑RAG** | Does retrieving past tickets help the LLM answer better? |
| **ML vs. LLM zero‑shot** | Cheap/fast model vs. expensive/slow (but smarter) model |

### Endpoint logic (`POST /api/query`)

1. **Retrieve** top‑k similar tickets from ChromaDB  
2. **LLM with RAG** – answer using context  
3. **LLM without RAG** – answer from general knowledge  
4. **ML predictor** – engineered features → Random Forest → urgency + confidence  
5. **LLM zero‑shot** – structured output (JSON) classification  
6. **Log everything** – latencies, token counts, costs, retrieved texts  

### Cost tracking

- **ML model** – $0 (always)  
- **Gemini API** – free tier (up to 250 requests/day) – cost displayed as $0  
- If you switch to OpenAI, real pricing applies (configured in `cost_tracker.py`)

## 🐳 Docker Commands

| Command | Action |
|---------|--------|
| `docker compose up --build` | Build and start everything |
| `docker compose down` | Stop all services |
| `docker compose logs -f backend` | Watch backend logs |
| `docker compose exec backend bash` | Open a shell inside backend |

## 📊 Example Output (Frontend)

After typing `"My account is locked"` you’ll see:

- **RAG answer** – references past lockout tickets  
- **Non‑RAG answer** – generic help  
- **Source panel** – 3 most similar past tickets (with similarity %)  
- **Comparison table** – ML says “urgent” (0.99 confidence, 2ms, $0) vs. LLM zero‑shot says “urgent” (reasoning: “account lock is time‑sensitive”, 810ms, $0)

## 🔐 Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `GEMINI_API_KEY` | Your Google AI Studio key | `AIza...` |
| `MODEL_NAME` | Gemini model to use | `gemini-2.0-flash-exp` |
| `VECTOR_STORE_PATH` | Where ChromaDB stores embeddings | `./vector_store` |
| `LOG_PATH` | Directory for JSON logs | `./logs` |
| `TOP_K` | Number of tickets to retrieve | `3` |

## 🧪 Known Limitations

- Gemini free tier: 250 requests/day – enough for demo, not production  
- Vector store must be built manually before first run (or volume will be empty)  
- ML model’s high accuracy (99.7%) reflects the engineered features – it works well for surface urgency signals but may miss subtle nuance  

## 🚢 Deployment

To deploy on a cloud VM (e.g., DigitalOcean, AWS EC2):

```bash
# Copy your code and .env to the server
scp -r . user@server:/app
ssh user@server
cd /app
docker compose up --build -d
```

The frontend will be on port 3000, backend on 8000. Use a reverse proxy (nginx) if you need HTTPS.

## 👥 Contributing

This was built as a project for the IE Bootcamp. Feel free to fork and extend – especially the frontend comparison visuals or adding more LLM providers.

## 📄 License

MIT (or as required by your bootcamp – adjust accordingly)

---

**One command to rule them all:**  
```bash
docker compose up --build
```