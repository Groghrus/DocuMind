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
