from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

try:
    from routers import query
    from logging_config import setup_logging
except ModuleNotFoundError as exc:
    if exc.name not in {"routers", "logging_config"}:
        raise
    from models.routers import query
    from models.logging_config import setup_logging

setup_logging()

app = FastAPI(title="Decision Intelligence Assistant")
app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"https?://(localhost|127\.0\.0\.1)(:\d+)?",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(query.router, prefix="/api", tags=["query"])

@app.get("/health")
def health():
    return {"status": "ok"}
