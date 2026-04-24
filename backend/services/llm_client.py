import json
import time

from openai import OpenAI
from pydantic import BaseModel, ValidationError

try:
    from google import genai
    from google.genai import types
except ImportError:  # pragma: no cover - handled at runtime when Gemini is selected
    genai = None
    types = None

from config import get_settings
from prompts import PLAIN_SYSTEM_PROMPT, format_grounded_system_prompt
from utils.cost_tracker import calculate_llm_cost

settings = get_settings()


class PriorityPrediction(BaseModel):
    label: str
    reasoning: str


class LLMClient:
    def __init__(self):
        self.provider = settings.resolved_llm_provider
        self.model = settings.effective_model_name

        if self.provider == "gemini":
            if genai is None or types is None:
                raise RuntimeError(
                    "Gemini support requires the google-genai package to be installed."
                )
            self.client = genai.Client(api_key=settings.llm_api_key)
        else:
            self.client = OpenAI(api_key=settings.llm_api_key)

    def _count_tokens(self, text: str) -> int:
        return int(len(text.split()) * 1.3)

    def _chat_openai(
        self, system_prompt: str, user_prompt: str, temperature: float
    ) -> tuple[str, int]:
        response = self.client.chat.completions.create(
            model=self.model,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
            temperature=temperature,
        )

        answer = response.choices[0].message.content or ""
        tokens = (
            response.usage.total_tokens
            if getattr(response, "usage", None)
            else self._count_tokens(system_prompt + user_prompt + answer)
        )
        return answer, tokens

    def _chat_gemini(
        self,
        system_prompt: str,
        user_prompt: str,
        temperature: float,
        response_mime_type: str | None = None,
    ) -> tuple[str, int]:
        response = self.client.models.generate_content(
            model=self.model,
            contents=user_prompt,
            config=types.GenerateContentConfig(
                system_instruction=system_prompt,
                temperature=temperature,
                max_output_tokens=500,
                response_mime_type=response_mime_type,
            ),
        )

        answer = response.text or ""
        usage = getattr(response, "usage_metadata", None)
        tokens = (
            usage.total_token_count
            if usage and getattr(usage, "total_token_count", None)
            else self._count_tokens(system_prompt + user_prompt + answer)
        )
        return answer, tokens

    def _chat(
        self,
        system_prompt: str,
        user_prompt: str,
        temperature: float,
        response_mime_type: str | None = None,
    ) -> tuple[str, int]:
        if self.provider == "gemini":
            return self._chat_gemini(
                system_prompt,
                user_prompt,
                temperature,
                response_mime_type=response_mime_type,
            )
        return self._chat_openai(system_prompt, user_prompt, temperature)

    def generate_rag_answer(self, query: str, context: list[str]) -> dict:
        context_str = "\n".join([f"- {text}" for text in context]) or "- No retrieved tickets."
        system_prompt = format_grounded_system_prompt(context_str)
        user_prompt = f"Customer question: {query}"

        start = time.time()
        answer, tokens = self._chat(system_prompt, user_prompt, temperature=0.2)
        latency = (time.time() - start) * 1000

        return {
            "answer": answer,
            "latency_ms": latency,
            "tokens": tokens,
            "cost": calculate_llm_cost(tokens, self.model),
        }

    def generate_non_rag_answer(self, query: str) -> dict:
        system_prompt = PLAIN_SYSTEM_PROMPT
        user_prompt = f"Customer question: {query}"

        start = time.time()
        answer, tokens = self._chat(system_prompt, user_prompt, temperature=0.2)
        latency = (time.time() - start) * 1000

        return {
            "answer": answer,
            "latency_ms": latency,
            "tokens": tokens,
            "cost": calculate_llm_cost(tokens, self.model),
        }

    def zero_shot_priority(self, query: str) -> dict:
        system_prompt = """You are a ticket classification system.
Return valid JSON with exactly two keys:
- label: either "urgent" or "normal"
- reasoning: a short explanation
"""
        user_prompt = f"Message: {query}\n\nClassify the urgency."

        start = time.time()
        answer, tokens = self._chat(
            system_prompt,
            user_prompt,
            temperature=0.0,
            response_mime_type="application/json" if self.provider == "gemini" else None,
        )
        latency = (time.time() - start) * 1000

        try:
            parsed = PriorityPrediction.model_validate(json.loads(answer))
        except (json.JSONDecodeError, ValidationError):
            parsed = PriorityPrediction(
                label="urgent" if "urgent" in answer.lower() else "normal",
                reasoning=answer.strip() or "Model did not return valid JSON.",
            )

        return {
            "label": parsed.label,
            "reasoning": parsed.reasoning,
            "latency_ms": latency,
            "tokens": tokens,
            "cost": calculate_llm_cost(tokens, self.model),
        }
