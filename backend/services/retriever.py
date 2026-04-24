from __future__ import annotations

import chromadb
from chromadb.utils import embedding_functions

try:
    from config import get_settings
except ModuleNotFoundError as exc:
    if exc.name != "config":
        raise
    from models.config import get_settings


settings = get_settings()


class Retriever:
    def __init__(self):
        self.top_k = settings.top_k
        self.embedding_fn = embedding_functions.SentenceTransformerEmbeddingFunction(
            model_name=settings.embedding_model
        )
        self.client = chromadb.PersistentClient(path=settings.vector_store_path)
        self.collection = self.client.get_or_create_collection(
            name="tickets",
            embedding_function=self.embedding_fn,
            metadata={"hnsw:space": "cosine"},
        )

    def retrieve(self, query: str, top_k: int | None = None) -> list[dict]:
        result = self.collection.query(
            query_texts=[query],
            n_results=top_k or self.top_k,
        )

        documents = result.get("documents", [[]])[0]
        metadatas = result.get("metadatas", [[]])[0]
        distances = result.get("distances", [[]])[0]

        items = []
        for document, metadata, distance in zip(documents, metadatas, distances):
            similarity = max(0.0, 1.0 - float(distance))
            items.append(
                {
                    "text": document,
                    "priority": str((metadata or {}).get("priority", "unknown")),
                    "similarity": similarity,
                }
            )
        return items
