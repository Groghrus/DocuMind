import logging

import httpx

from app.core.config import settings

logger = logging.getLogger(__name__)


async def chat(question: str, user_id: str = "default") -> dict:
    """Send a question to Dify and return the response."""
    if not settings.use_dify:
        return {"skipped": True, "reason": "USE_DIFY=false"}
    if not settings.dify_api_key:
        return {"error": "DIFY_API_KEY not set"}

    url = f"{settings.dify_api_url.rstrip('/')}/chat-messages"
    headers = {"Authorization": f"Bearer {settings.dify_api_key}", "Content-Type": "application/json"}
    payload = {
        "inputs": {},
        "query": question,
        "response_mode": "blocking",
        "conversation_id": "",
        "user": user_id,
    }
    try:
        async with httpx.AsyncClient(timeout=60) as client:
            resp = await client.post(url, headers=headers, json=payload)
            resp.raise_for_status()
            data = resp.json()
            return {
                "answer": data.get("answer", ""),
                "conversation_id": data.get("conversation_id", ""),
                "message_id": data.get("message_id", ""),
            }
    except Exception as exc:  # noqa: BLE001
        logger.warning("Dify chat failed: %s", exc)
        return {"error": str(exc)}


async def run_evaluation(test_cases: list[dict]) -> list[dict]:
    """Run evaluation against Dify. Each case: {question, expected}."""
    results = []
    for case in test_cases:
        res = await chat(case["question"])
        answer = res.get("answer", "")
        results.append({
            "question": case["question"],
            "expected": case.get("expected"),
            "answer": answer,
            "error": res.get("error"),
        })
    return results
