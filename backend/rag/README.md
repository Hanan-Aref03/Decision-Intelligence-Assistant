# RAG Notes

This project already has the pieces of a Retrieval-Augmented Generation pipeline.

Active runtime path:

1. `backend/services/embedding_builder.py`
   Loads the ticket CSV, embeds each ticket text with a sentence-transformer model,
   and stores the vectors in Chroma under the `tickets` collection.

2. `backend/services/retriever.py`
   Queries that Chroma collection at request time and returns the top-k most similar
   ticket texts plus priority metadata and similarity scores.

3. `backend/routers/query.py`
   Calls the retriever first, extracts the retrieved ticket texts, then passes them
   into the LLM client for the grounded answer.

4. `backend/services/llm_client.py`
   Uses:
   - `backend/prompts/grounded_answer.py` for the context-grounded answer
   - `backend/prompts/plain_answer.py` for the non-RAG baseline answer

Why chunking is not central in the current app:

- Your dataset is support tickets, and each row is already a short text unit.
- Because of that, the active ingestion path currently treats each ticket as a single
  retrievable document instead of splitting it into smaller chunks.

What the `backend/rag/` package is for:

- `chunker.py`: split long documents into overlapping chunks
- `loader.py`: load CSV rows and optionally chunk them
- `embedder.py`: shared sentence-transformer embedder wrapper
- `vector_store.py`: Chroma wrapper
- `retriever.py`: small retrieval helper built on the vector store
- `pipeline.py`: simple indexing flow for teaching/demo use

So the project *does* have RAG support, but the main application path lives mostly in
`backend/services/` and `backend/routers/`, while `backend/rag/` is a cleaner helper
package you can grow if you want a more explicit RAG module structure.
