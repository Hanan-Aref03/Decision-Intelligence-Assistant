KNOWN_LLM_RATES = {
    "gemini-2.0-flash-exp": {"output_per_million": 0.40},
    "gemini-2.0-flash": {"output_per_million": 0.40},
    # Approximate legacy list prices; unknown models fall back to 0.0.
    "gpt-3.5-turbo": {"output_per_million": 1.50},
    "gpt-4-0613": {"output_per_million": 60.00},
    "gpt-4o-mini": {"output_per_million": 0.60},
}


def calculate_llm_cost(tokens: int, model: str) -> float:
    """Estimate output-token cost in USD for known LLM models."""
    rate = KNOWN_LLM_RATES.get(model, {}).get("output_per_million")
    if rate is None:
        return 0.0
    return tokens * (rate / 1_000_000)
