import json
from typing import Dict, Any
from app.config import settings

def parse_user_query(query: str) -> Dict[str, Any]:
    q_lower = query.lower()
    
    intent = "general_summary"
    if "compare" in q_lower or "versus" in q_lower or "vs" in q_lower or "selling" in q_lower and "executing" in q_lower or "more work than" in q_lower:
        intent = "cross_board_comparison"
    elif "pipeline" in q_lower or "quarter" in q_lower or "deal" in q_lower:
        intent = "sales_pipeline"
    elif "delay" in q_lower or "stalled" in q_lower or "project" in q_lower or "execution" in q_lower:
        intent = "operations_delay"
    elif "collected" in q_lower or "revenue" in q_lower or "bill" in q_lower or "receivable" in q_lower:
        intent = "financial_overview"
    elif "leadership" in q_lower or "update" in q_lower or "report" in q_lower:
        intent = "leadership_update"

    # Attempt Gemini Intent parsing if API Key is available
    if settings.GEMINI_API_KEY:
        try:
            from google import genai
            client = genai.Client(api_key=settings.GEMINI_API_KEY)
            prompt = f"""
            Extract user query intent for a Business Intelligence platform analyzing Sales Pipeline and Project Operations.
            Query: "{query}"

            Return JSON matching schema:
            {{
              "intent": "sales_pipeline | operations_delay | financial_overview | cross_board_comparison | leadership_update | custom",
              "boards": ["deals", "work_orders"],
              "filters": {{}},
              "metrics": []
            }}
            """
            response = client.models.generate_content(
                model='gemini-2.5-flash',
                contents=prompt,
            )
            text = response.text
            if "```json" in text:
                text = text.split("```json")[1].split("```")[0].strip()
            elif "```" in text:
                text = text.split("```")[1].split("```")[0].strip()
            parsed = json.loads(text)
            if "intent" in parsed:
                return parsed
        except Exception:
            pass

    return {
        "intent": intent,
        "boards": ["deals", "work_orders"],
        "filters": {},
        "metrics": []
    }
