from .vector_store import VectorStore


class Retriever:
    def __init__(self, persist_directory: str, top_k: int = 3):
        self.store = VectorStore(persist_directory)
        self.top_k = top_k

    def retrieve(self, query: str):
        results = self.store.query(query, n_results=self.top_k)
        tickets = []
        documents = results.get("documents", [[]])[0]
        metadatas = results.get("metadatas", [[]])[0]
        distances = results.get("distances", [[]])[0]

        for document, metadata, distance in zip(documents, metadatas, distances):
            tickets.append(
                {
                    "text": document,
                    "similarity": max(0.0, 1 - float(distance)),
                    "metadata": metadata or {},
                }
            )
        return tickets
