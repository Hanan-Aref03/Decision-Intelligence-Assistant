from fastapi import APIRouter, HTTPException, Depends
import time
import logging

try:
    from schemas.models import QueryResponse, RetrievedTicket, LLMAnswer, MLPrediction
    from services.retriever import Retriever
    from services.ml_predictor import MLPredictor
    from services.llm_client import LLMClient
    from utils.feature_extractor import extract_features
except ModuleNotFoundError:
    from models.schemas.models import (
        LLMAnswer,
        MLPrediction,
        QueryResponse,
        RetrievedTicket,
    )
    from models.services.llm_client import LLMClient
    from models.services.ml_predictor import MLPredictor
    from models.services.retriever import Retriever
    from models.utils.feature_extractor import extract_features

logger = logging.getLogger(__name__)
router = APIRouter()

# Singleton instances (lazy loading)
_retriever = None
_ml_predictor = None
_llm_client = None

def get_retriever():
    global _retriever
    if _retriever is None:
        _retriever = Retriever()
    return _retriever

def get_ml_predictor():
    global _ml_predictor
    if _ml_predictor is None:
        _ml_predictor = MLPredictor()
    return _ml_predictor

def get_llm_client():
    global _llm_client
    if _llm_client is None:
        _llm_client = LLMClient()
    return _llm_client

@router.post("/query", response_model=QueryResponse)
async def process_query(
    query: str,
    retriever: Retriever = Depends(get_retriever),
    ml: MLPredictor = Depends(get_ml_predictor),
    llm: LLMClient = Depends(get_llm_client)
):
    start_total = time.time()
    
    # 1. Retrieve similar tickets
    retrieved = retriever.retrieve(query)
    context_texts = [t["text"] for t in retrieved]
    
    # 2. Generate RAG and non-RAG answers (parallel? We'll do sequential for simplicity)
    rag_resp = llm.generate_rag_answer(query, context_texts)
    non_rag_resp = llm.generate_non_rag_answer(query)
    
    # 3. ML prediction (requires engineered features)
    features = extract_features(query)   # implement this
    ml_pred = ml.predict(query, features)
    
    # 4. LLM zero-shot priority
    llm_zs = llm.zero_shot_priority(query)
    
    total_latency = (time.time() - start_total) * 1000
    
    # Logging (to file)
    log_entry = {
        "query": query,
        "retrieved": retrieved,
        "rag_answer": rag_resp,
        "non_rag_answer": non_rag_resp,
        "ml_prediction": ml_pred,
        "llm_zero_shot": llm_zs,
        "total_latency_ms": total_latency
    }
    logger.info(log_entry)
    
    return QueryResponse(
        query=query,
        retrieved_tickets=[RetrievedTicket(**t) for t in retrieved],
        rag_answer=LLMAnswer(**rag_resp),
        non_rag_answer=LLMAnswer(**non_rag_resp),
        ml_prediction=MLPrediction(**ml_pred),
        llm_zero_shot=llm_zs,
        total_latency_ms=total_latency
    )
