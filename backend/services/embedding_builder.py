import argparse
from pathlib import Path

import chromadb
import pandas as pd
from chromadb.utils import embedding_functions

try:
    from config import get_settings
except ModuleNotFoundError:
    from models.config import get_settings

DEFAULT_CSV_PATH = Path(__file__).resolve().parents[3] / "data" / "inbound_labeled.csv"
DEFAULT_BATCH_SIZE = 1000


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Build the Chroma vector store from labeled inbound tickets."
    )
    parser.add_argument(
        "--csv-path",
        type=Path,
        default=DEFAULT_CSV_PATH,
        help=f"Path to the labeled inbound CSV. Defaults to {DEFAULT_CSV_PATH}.",
    )
    parser.add_argument(
        "--batch-size",
        type=int,
        default=DEFAULT_BATCH_SIZE,
        help=f"Number of rows to embed per batch. Defaults to {DEFAULT_BATCH_SIZE}.",
    )
    parser.add_argument(
        "--limit",
        type=int,
        default=None,
        help="Optional maximum number of rows to embed for smoke tests.",
    )
    return parser.parse_args()


def build_vector_store(
    csv_path: str | Path = DEFAULT_CSV_PATH,
    batch_size: int = DEFAULT_BATCH_SIZE,
    limit: int | None = None,
):
    """Load past tickets, embed them, and store in Chroma."""
    settings = get_settings()
    csv_path = Path(csv_path)

    if batch_size < 1:
        raise ValueError("batch_size must be a positive integer.")
    if limit is not None and limit < 1:
        raise ValueError("limit must be a positive integer.")
    if not csv_path.exists():
        raise FileNotFoundError(f"Input dataset not found: {csv_path}")

    print(f"Loading dataset from {csv_path}...")
    # Use sentence-transformers via Chroma's embedding function
    embedding_fn = embedding_functions.SentenceTransformerEmbeddingFunction(
        model_name=settings.embedding_model
    )

    # Persistent Chroma client
    chroma_client = chromadb.PersistentClient(path=settings.vector_store_path)
    # Delete existing collection if needed
    try:
        chroma_client.delete_collection("tickets")
    except Exception:
        pass
    collection = chroma_client.create_collection(
        name="tickets",
        embedding_function=embedding_fn,
        metadata={"hnsw:space": "cosine"}
    )

    total_added = 0

    for chunk in pd.read_csv(csv_path, chunksize=batch_size):
        if "text" not in chunk.columns or "priority" not in chunk.columns:
            raise ValueError("Expected 'text' and 'priority' columns in the input CSV.")

        if limit is not None:
            remaining = limit - total_added
            if remaining <= 0:
                break
            chunk = chunk.head(remaining)

        batch_texts = chunk["text"].astype(str).tolist()
        batch_priorities = chunk["priority"].astype(str).tolist()
        batch_ids = [
            f"ticket_{index}"
            for index in range(total_added, total_added + len(batch_texts))
        ]

        if not batch_texts:
            continue

        collection.add(
            documents=batch_texts,
            ids=batch_ids,
            metadatas=[{"priority": p} for p in batch_priorities]
        )
        total_added += len(batch_texts)
        print(f"Added {total_added} tickets...")

    print(f"Vector store built at {settings.vector_store_path}")
    return collection

if __name__ == "__main__":
    args = parse_args()
    build_vector_store(
        csv_path=args.csv_path,
        batch_size=args.batch_size,
        limit=args.limit,
    )
