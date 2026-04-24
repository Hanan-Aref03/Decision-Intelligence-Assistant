from .loader import load_tickets
from .vector_store import VectorStore


def index_tickets(
    csv_path: str,
    persist_directory: str,
    chunk_size: int | None = None,
    overlap: int = 50,
):
    tickets = load_tickets(csv_path, chunk_size=chunk_size, overlap=overlap)
    store = VectorStore(persist_directory)
    # Optional: clear existing collection
    store.delete_collection()
    store = VectorStore(persist_directory)  # recreate
    
    ids = [t["id"] for t in tickets]
    texts = [t["text"] for t in tickets]
    metadatas = [t["metadata"] for t in tickets]
    
    # Add in batches (e.g., 1000 at a time)
    batch_size = 1000
    for i in range(0, len(ids), batch_size):
        store.add_documents(
            ids[i : i + batch_size],
            texts[i : i + batch_size],
            metadatas[i : i + batch_size],
        )
        print(f"Indexed {i+len(ids[i:i+batch_size])} / {len(ids)}")
    
    print("Indexing complete.")
