"""Application settings, read from environment variables (and a local `.env` file in development)."""

from functools import lru_cache

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    # --- App ---
    app_name: str = "Halcer API"
    environment: str = Field(default="development", description="development | staging | production")
    api_prefix: str = "/api"

    # --- MongoDB ---
    mongodb_uri: str = "mongodb://localhost:27017"
    mongodb_db: str = "halcer"
    mongodb_timeout_ms: int = 5000

    # --- CORS: comma-separated list of allowed frontend origins ---
    cors_origins: str = "http://localhost:3000"

    # --- Admin endpoints (manage content). Disabled when empty. ---
    admin_api_key: str = ""

    # --- Image uploads (admin panel) ---
    max_image_bytes: int = 5 * 1024 * 1024  # 5 MB

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip().rstrip("/") for o in self.cors_origins.split(",") if o.strip()]

    @property
    def is_production(self) -> bool:
        return self.environment.lower() == "production"


@lru_cache
def get_settings() -> Settings:
    return Settings()
