import requests
from typing import Dict, Any, Optional
from app.config import settings
from app.monday.queries import GET_DEALS_BOARD_QUERY, GET_WORK_ORDERS_BOARD_QUERY

class MondayClient:
    def __init__(self, api_key: Optional[str] = None):
        self.api_key = api_key or settings.MONDAY_API_KEY
        self.url = "https://api.monday.com/v2"

    def execute_query(self, query: str, variables: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        if not self.api_key:
            raise ValueError("MONDAY_API_KEY is not configured")
        
        headers = {
            "Authorization": self.api_key,
            "Content-Type": "application/json",
            "API-Version": "2023-10"
        }
        res = requests.post(self.url, json={"query": query, "variables": variables or {}}, headers=headers, timeout=15)
        res.raise_for_status()
        return res.json()

    def get_deals_board(self, board_id: Optional[str] = None) -> Dict[str, Any]:
        bid = board_id or settings.MONDAY_DEALS_BOARD_ID
        return self.execute_query(GET_DEALS_BOARD_QUERY, {"boardId": bid})

    def get_work_orders_board(self, board_id: Optional[str] = None) -> Dict[str, Any]:
        bid = board_id or settings.MONDAY_WORK_ORDERS_BOARD_ID
        return self.execute_query(GET_WORK_ORDERS_BOARD_QUERY, {"boardId": bid})
