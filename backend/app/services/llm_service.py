from app.ai.llm.client import LLMClient
from app.ai.llm.prompts import CLASSIFY_SYSTEM, EXTRACT_SYSTEM
from app.schemas.fields import DocumentFields


async def classify_document(text: str) -> str:
    client = LLMClient()
    data = await client.chat_json(CLASSIFY_SYSTEM, text[:4000])
    return data.get("doc_type", "other")


async def extract_fields(text: str) -> DocumentFields:
    client = LLMClient()
    data = await client.chat_json(EXTRACT_SYSTEM, text[:6000])
    return DocumentFields(**{k: data.get(k) for k in DocumentFields.model_fields})
