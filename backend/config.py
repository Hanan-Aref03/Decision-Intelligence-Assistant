#Load environment Variables with pydantic
from functools import lru_cache
from pathlib import Path

from pydantic import field_validator
from pydantic_settings import BaseSettings


PROJECT_ROOT = Path(__file__).resolve().parents[1]
ENV_FILE = PROJECT_ROOT / ".env"
VECTOR_STORE_DIR = PROJECT_ROOT / "vector_store"
LOG_DIR = PROJECT_ROOT / "logs"

class Settings(BaseSettings):
    openai_api_key: str | None = None
    gemini_api_key: str | None = None
    llm_provider: str = "auto"
    model_name: str | None = None
    vector_store_path: str = str(VECTOR_STORE_DIR)
    log_path: str = str(LOG_DIR)
    embedding_model: str = "sentence-transformers/all-MiniLM-L6-v2"
    top_k: int = 3

    class Config:
        env_file = str(ENV_FILE)
        env_file_encoding = "utf-8"

    @field_validator("vector_store_path", "log_path", mode="before")
    @classmethod
    def resolve_repo_relative_paths(cls, value: str | Path) -> str:
        path = Path(value)
        if not path.is_absolute():
            path = PROJECT_ROOT / path
        return str(path)

    @field_validator("llm_provider", mode="before")
    @classmethod
    def normalize_provider(cls, value: str | None) -> str:
        provider = (value or "auto").strip().lower()
        if provider not in {"auto", "openai", "gemini"}:
            raise ValueError("LLM_PROVIDER must be one of: auto, openai, gemini")
        return provider

    @property
    def resolved_llm_provider(self) -> str:
        if self.llm_provider != "auto":
            return self.llm_provider

        model_name = (self.model_name or "").strip().lower()
        if model_name.startswith("gemini"):
            return "gemini"
        if model_name.startswith(("gpt", "o1", "o3", "o4", "chatgpt")):
            return "openai"
        if self.openai_api_key and not self.gemini_api_key:
            return "openai"
        if self.gemini_api_key and not self.openai_api_key:
            return "gemini"
        return "openai"

    @property
    def effective_model_name(self) -> str:
        configured = (self.model_name or "").strip()
        provider = self.resolved_llm_provider

        if provider == "gemini":
            if configured.lower().startswith("gemini"):
                return configured
            return "gemini-2.0-flash"

        if configured and not configured.lower().startswith("gemini"):
            return configured
        return "gpt-4o-mini"

    @property
    def llm_api_key(self) -> str:
        provider = self.resolved_llm_provider
        api_key = self.gemini_api_key if provider == "gemini" else self.openai_api_key
        if not api_key:
            raise ValueError(
                f"Set the API key for the selected provider ({provider}) in the project .env file."
            )
        return api_key

@lru_cache()
def get_settings():
    return Settings()
