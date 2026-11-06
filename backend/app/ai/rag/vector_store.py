from abc import ABC, abstractmethod
from typing import Any


class VectorStore(ABC):
    @abstractmethod
    def ensure_collection(self, name: str, vector_size: int) -> None:
        ...

    @abstractmethod
    def upsert(self, collection: str, ids: list[str], vectors: list[list[float]], payloads: list[dict[str, Any]], documents: list[str] | None = None) -> None:
        ...

    @abstractmethod
    def search(self, collection: str, vector: list[float], limit: int = 5) -> list[dict[str, Any]]:
        ...
