from pydantic import field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    database_url: str = "postgresql+psycopg://ferreteria:ferreteria_local@localhost:5432/ferreteria"
    jwt_secret: str = "cambiar-por-un-secreto-largo"
    admin_email: str = "admin@example.com"
    environment: str = "development"
    client_url: str = "http://localhost:5173"
    model_config = SettingsConfigDict(env_file=("../.env", ".env"), extra="ignore")

    @field_validator("database_url", mode="before")
    @classmethod
    def use_psycopg_driver(cls, value: str):
        if value.startswith("postgresql://"):
            return value.replace("postgresql://", "postgresql+psycopg://", 1)
        if value.startswith("postgres://"):
            return value.replace("postgres://", "postgresql+psycopg://", 1)
        return value

    @model_validator(mode="after")
    def validate_production_secrets(self):
        if self.environment == "production" and self.jwt_secret == "cambiar-por-un-secreto-largo":
            raise ValueError("JWT_SECRET debe configurarse en producción")
        return self


settings = Settings()
