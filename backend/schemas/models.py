from pydantic import BaseModel
from typing import List, Optional

class RetrievedTicket(BaseModel):
    text: str
    similarity: float
    priority: str

class MLPrediction(BaseModel):
    label: str
    confidence: float

class LLMPrediction(BaseModel):
    label: str
    reasoning: str

class LLMAnswer(BaseModel):
    answer: str
    latency_ms: float
    tokens: int
    cost: float

class QueryResponse(BaseModel):
    query: str
    retrieved_tickets: List[RetrievedTicket]
    rag_answer: LLMAnswer
    non_rag_answer: LLMAnswer
    ml_prediction: MLPrediction
    llm_zero_shot: dict  # includes label, reasoning, latency, cost
    total_latency_ms: float