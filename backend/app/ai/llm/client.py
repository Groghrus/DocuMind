import json
import logging
from typing import Any

from openai import AsyncOpenAI

from app.core.config import settings

logger = logging.getLogger(__name__)


class LLMClient:
    def __init__(self) -> None:
        self.provider = settings.default_llm_provider
        self.model = settings.default_llm_model
        self.client = AsyncOpenAI(
            api_key=settings.openai_api_key,
            base_url=settings.openai_base_url,
        )

    async def chat(self, system: str, user: str, json_mode: bool = False) -> str:
        kwargs = {
            "model": self.model,
            "messages": [
                {"role": "system", "content": system},
                {"role": "user", "content": user},
            ],
            "temperature": 0.1,
            "max_tokens": 512,
        }
        if json_mode:
            kwargs["response_format"] = {"type": "json_object"}
        resp = await self.client.chat.completions.create(**kwargs)
        usage = getattr(resp, "usage", None)
        if usage:
            logger.info("llm_usage model=%s prompt_tokens=%s completion_tokens=%s total=%s",
                        self.model, usage.prompt_tokens, usage.completion_tokens, usage.total_tokens)
        return resp.choices[0].message.content or ""

    async def chat_json(self, system: str, user: str) -> dict:
        raw = await self.chat(system, user, json_mode=True)
        try:
            return json.loads(raw)
        except json.JSONDecodeError:
            # попытка извлечь JSON из markdown-блоков
            import re
            m = re.search(r"\\{.*\\}", raw, re.DOTALL)
            if m:
                return json.loads(m.group(0))
            raise

    async def chat_with_tools(self, messages: list[dict], tools: list[dict]) -> Any:
        resp = await self.client.chat.completions.create(
            model=self.model,
            messages=messages,
            tools=tools,
            tool_choice="auto",
            temperature=0.2,
            max_tokens=256,
        )
        usage = getattr(resp, "usage", None)
        if usage:
            logger.info("llm_usage model=%s prompt_tokens=%s completion_tokens=%s total=%s",
                        self.model, usage.prompt_tokens, usage.completion_tokens, usage.total_tokens)
        return resp
