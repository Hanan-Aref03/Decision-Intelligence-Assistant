from sentence_transformers import SentenceTransformer
from chromadb.utils import embedding_functions


class Embedder:
    def __init__(self, model_name: str = "sentence-transformers/all-MiniLM-L6-v2"):
        self.model = SentenceTransformer(model_name)
        self.chroma_ef = embedding_functions.SentenceTransformerEmbeddingFunction(
            model_name=model_name
        )
    
    def embed(self, texts: list[str]) -> list[list[float]]:
        return self.model.encode(texts).tolist()
    
    def get_chroma_ef(self):
        return self.chroma_ef
