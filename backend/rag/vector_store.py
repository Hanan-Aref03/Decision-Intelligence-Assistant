import chromadb

from .embedder import Embedder


class VectorStore:
    def __init__(
        self,
        persist_directory: str,
        collection_name: str = "tickets",
        model_name: str = "sentence-transformers/all-MiniLM-L6-v2",
    ):
        self.client = chromadb.PersistentClient(path=persist_directory)
        self.embedder = Embedder(model_name=model_name)
        self.collection = self.client.get_or_create_collection(
            name=collection_name,
            embedding_function=self.embedder.get_chroma_ef(),
            metadata={"hnsw:space": "cosine"},
        )
    
    def add_documents(self, ids: list[str], texts: list[str], metadatas: list[dict]):
        self.collection.add(ids=ids, documents=texts, metadatas=metadatas)
    
    def query(self, query_text: str, n_results: int = 3) -> dict:
        return self.collection.query(
            query_texts=[query_text],
            n_results=n_results,
            include=["documents", "metadatas", "distances"],
        )
    
    def delete_collection(self):
        self.client.delete_collection(self.collection.name)
