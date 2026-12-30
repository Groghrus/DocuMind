import logging
import os
from pathlib import Path

from pydantic import model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

logger = logging.getLogger("documind.config")


_env_file = "../.env" if Path("../.env").exists() else ".env"


class Settings(BaseSettings):
    app_env: str = "development"
    app_name: str = "DocuMind"
    log_level: str = "INFO"
    secret_key: str = "change-me"
    access_token_expire_minutes: int = 15
    refresh_token_expire_days: int = 7

    cors_origins: str = "http://localhost:3000,http://localhost:3002"

    database_url: str = "postgresql+asyncpg://documind:documind@localhost:5432/documind"
    qdrant_url: str = "http://localhost:6333"
    qdrant_api_key: str = ""
    qdrant_collection: str = "documind_chunks"

    openai_api_key: str = ""
    openai_base_url: str = "https://api.openai.com/v1"
    anthropic_api_key: str = ""

    use_n8n: bool = False
    use_dify: bool = False
    vector_db: str = "chroma"

    n8n_webhook_url: str = "http://localhost:5678/webhook"
    dify_api_url: str = "http://localhost/v1"
    dify_api_key: str = ""
    default_llm_provider: str = "openai"
    default_llm_model: str = "gpt-4o-mini"
    embedding_provider: str = "openai"   # openai | local | huggingface | jina
    embedding_model: str = "text-embedding-3-small"
    local_embedding_model: str = "all-MiniLM-L6-v2"
    jina_api_key: str = ""
    jina_embedding_model: str = "jina-embeddings-v3"

    upload_dir: str = "./uploads"
    max_file_size_mb: int = 20

    model_config = SettingsConfigDict(env_file=_env_file, extra="ignore")

    @model_validator(mode="after")
    def validate_production_settings(self):
        if self.secret_key == "change-me":
            if self.app_env == "production":
                raise ValueError("SECRET_KEY must be set to a strong random value in production")
            logger.warning("Default SECRET_KEY is used — set a strong SECRET_KEY before deploying")
        if self.app_env == "production" and "-pooler" not in self.database_url:
            logger.warning(
                "Production DATABASE_URL does not use the Neon pooler (-pooler); "
                "serverless functions may exhaust database connections"
            )
        return self

    @property
    def cors_origins_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


settings = Settings()
