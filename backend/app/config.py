import os
from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import Optional

class Settings(BaseSettings):
    APP_NAME: str = "Skylark BI Agent API"
    ENVIRONMENT: str = "development"
    GEMINI_API_KEY: Optional[str] = os.getenv("GEMINI_API_KEY", "")
    MONDAY_API_KEY: Optional[str] = os.getenv("MONDAY_API_KEY", "")
    MONDAY_DEALS_BOARD_ID: Optional[str] = os.getenv("MONDAY_DEALS_BOARD_ID", "")
    MONDAY_WORK_ORDERS_BOARD_ID: Optional[str] = os.getenv("MONDAY_WORK_ORDERS_BOARD_ID", "")
    
    DEAL_FUNNEL_EXCEL_PATH: str = os.getenv(
        "DEAL_FUNNEL_EXCEL_PATH",
        r"C:\Users\rohit\Downloads\Deal funnel Data.xlsx"
    )
    WORK_ORDER_EXCEL_PATH: str = os.getenv(
        "WORK_ORDER_EXCEL_PATH",
        r"C:\Users\rohit\Downloads\Work_Order_Tracker Data.xlsx"
    )

    # Closure Probability Weight Assumptions (Configurable via Environment)
    HIGH_PROBABILITY_WEIGHT: float = float(os.getenv("HIGH_PROBABILITY_WEIGHT", "0.80"))
    MEDIUM_PROBABILITY_WEIGHT: float = float(os.getenv("MEDIUM_PROBABILITY_WEIGHT", "0.50"))
    LOW_PROBABILITY_WEIGHT: float = float(os.getenv("LOW_PROBABILITY_WEIGHT", "0.20"))

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

settings = Settings()

