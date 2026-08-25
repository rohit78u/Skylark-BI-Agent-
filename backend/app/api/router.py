from fastapi import APIRouter, HTTPException
from app.schemas.models import (
    DashboardSummaryResponse,
    SalesDashboardResponse,
    OperationsDashboardResponse,
    FinancialDashboardResponse,
    ChatQueryRequest,
    ChatQueryResponse,
    LeadershipUpdateRequest,
    LeadershipUpdateResponse,
    NotificationsResponse,
    UserProfileResponse
)
from app.services.orchestrator import orchestrator

router = APIRouter()

@router.get("/health")
def health_check():
    return {"status": "ok", "service": "Skylark BI Agent API"}

@router.get("/api/dashboard/summary", response_model=DashboardSummaryResponse)
def get_dashboard_summary():
    try:
        return orchestrator.get_summary_dashboard()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/api/dashboard/sales", response_model=SalesDashboardResponse)
def get_sales_dashboard():
    try:
        return orchestrator.get_sales_dashboard()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/api/dashboard/operations", response_model=OperationsDashboardResponse)
def get_operations_dashboard():
    try:
        return orchestrator.get_operations_dashboard()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/api/dashboard/financial", response_model=FinancialDashboardResponse)
def get_financial_dashboard():
    try:
        return orchestrator.get_financial_dashboard()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/api/chat", response_model=ChatQueryResponse)
def handle_chat_query(req: ChatQueryRequest):
    try:
        if not req.query or not req.query.strip():
            raise HTTPException(status_code=400, detail="Query cannot be empty")
        return orchestrator.process_chat_query(req.query.strip())
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/api/leadership-update", response_model=LeadershipUpdateResponse)
def generate_leadership_report(req: LeadershipUpdateRequest):
    try:
        tf = req.time_frame or "Q1 2026"
        return orchestrator.get_leadership_update(tf)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/api/notifications", response_model=NotificationsResponse)
def get_notifications():
    try:
        return orchestrator.get_notifications()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/api/user/profile", response_model=UserProfileResponse)
def get_user_profile():
    try:
        return orchestrator.get_user_profile()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

