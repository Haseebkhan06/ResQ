"""
Centralized application settings, loaded from environment variables / .env.

Every other module reads configuration through `settings`, so there is a
single source of truth and nothing hardcodes secrets or paths.
"""
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # Database
    database_url: str = "sqlite:///./resq.db"

    # Auth / JWT
    secret_key: str = "changeme-generate-a-real-random-secret-key"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 1440

    # Uploads
    upload_dir: str = "uploads"
    max_upload_size_mb: int = 15

    # CORS
    cors_origins: str = "*"

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")

    @property
    def cors_origin_list(self) -> list[str]:
        if self.cors_origins.strip() == "*":
            return ["*"]
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


settings = Settings()
