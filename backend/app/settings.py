from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")

    database_url: str = "sqlite:///./everycent.db"
    cors_origins: str = "http://localhost:5173"
    tesseract_cmd: str | None = None

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]

    @property
    def categories_path(self) -> Path:
        app_dir = Path(__file__).resolve().parent
        backend_root = app_dir.parent
        candidates = [
            backend_root / "shared" / "categories.json",
            backend_root.parent / "shared" / "categories.json",
        ]
        for candidate in candidates:
            if candidate.exists():
                return candidate
        raise FileNotFoundError("Could not locate shared/categories.json")


settings = Settings()
