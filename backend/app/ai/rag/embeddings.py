import asyncio

from app.core.config import settings


class EmbeddingClient:
    def __init__(self) -> None:
        self.provider = settings.embedding_provider
        self.model = settings.embedding_model
        self.local_model = settings.local_embedding_model
        self._local = None

    async def embed(self, texts: list[str]) -> list[list[float]]:
        if self.provider == "local":
            return await asyncio.to_thread(self._embed_local, texts)
        if self.provider == "huggingface":
            return await self._embed_huggingface(texts)
        if self.provider == "jina":
            return await self._embed_jina(texts)
        return await self._embed_openai(texts)

    def _embed_local(self, texts: list[str]) -> list[list[float]]:
        if self._local is None:
            from sentence_transformers import SentenceTransformer
            self._local = SentenceTransformer(self.local_model)
        vectors = self._local.encode(texts, convert_to_numpy=True)
        return [v.tolist() for v in vectors]

    async def _embed_openai(self, texts: list[str]) -> list[list[float]]:
        from openai import AsyncOpenAI
        client = AsyncOpenAI(api_key=settings.openai_api_key, base_url=settings.openai_base_url)
        resp = await client.embeddings.create(model=self.model, input=texts)
        return [d.embedding for d in resp.data]

    async def _embed_huggingface(self, texts: list[str]) -> list[list[float]]:
        import httpx
        url = f"https://api-inference.huggingface.co/pipeline/feature-extraction/{self.local_model}"
        async with httpx.AsyncClient(timeout=30) as client:
            resp = await client.post(url, json={"inputs": texts})
            resp.raise_for_status()
            data = resp.json()
            # HF returns list of vectors for each input
            if isinstance(data, list) and len(data) > 0 and isinstance(data[0], list):
                return data
            # Single text returns single vector
            if isinstance(data, list) and len(data) > 0 and isinstance(data[0], float):
                return [data]
            raise ValueError("Unexpected HF response format")

    async def _embed_jina(self, texts: list[str]) -> list[list[float]]:
        import httpx
        url = "https://api.jina.ai/v1/embeddings"
        headers = {"Authorization": f"Bearer {settings.jina_api_key}"}
        async with httpx.AsyncClient(timeout=30) as client:
            resp = await client.post(
                url,
                headers=headers,
                json={"input": texts, "model": settings.jina_embedding_model},
            )
            resp.raise_for_status()
            data = resp.json()
            return [d["embedding"] for d in data["data"]]
