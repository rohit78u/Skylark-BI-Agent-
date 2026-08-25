from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional

class DealItem(BaseModel):
    deal_name: str
    owner_code: str
    client_code: str
    deal_status: str  # OPEN, WON, DEAD, ON_HOLD, UNKNOWN
    close_date_actual: Optional[str] = None
    closure_probability: str  # High, Medium, Low, Unknown
    closure_probability_weight: float = 0.5
    deal_value: float = 0.0
    tentative_close_date: Optional[str] = None
    deal_stage: str
    product_deal: Optional[str] = None
    sector: str
    created_date: Optional[str] = None

class WorkOrderItem(BaseModel):
    deal_name_masked: str
    customer_name_code: str
    serial_number: str
    nature_of_work: str
    last_executed_month: Optional[str] = None
    execution_status: str  # Completed, Ongoing, Executed until current month, Not Started, Pause / struck, Partial Completed, Details pending from Client
    data_delivery_date: Optional[str] = None
    date_of_po_loi: Optional[str] = None
    document_type: Optional[str] = None
    probable_start_date: Optional[str] = None
    probable_end_date: Optional[str] = None
    bd_kam_code: str
    sector: str
    type_of_work: Optional[str] = None
    has_skylark_software: bool = False
    last_invoice_date: Optional[str] = None
    latest_invoice_no: Optional[str] = None
    amount_excl_gst: float = 0.0
    amount_incl_gst: float = 0.0
    billed_value_excl_gst: float = 0.0
    billed_value_incl_gst: float = 0.0
    collected_amount_incl_gst: float = 0.0
    to_be_billed_excl_gst: float = 0.0
    to_be_billed_incl_gst: float = 0.0
    amount_receivable: float = 0.0
    billing_status: str  # Billed, Partially Billed, Not Billable, Update Required, Stuck, Unknown
    collection_status: Optional[str] = None
    wo_status_billed: Optional[str] = None

class DataQualityWarning(BaseModel):
    id: str
    category: str
    title: str
    description: str
    severity: str  # high, medium, low
    impact: str
    affected_count: int
    action_prompt: str

class DataQualitySummary(BaseModel):
    completeness_score: float
    total_warnings: int
    warnings: List[DataQualityWarning]

# API Endpoint Payload Schemas
class KpiMetric(BaseModel):
    title: str
    value: str
    raw_value: float
    badge: str
    badge_type: str  # positive, warning, negative, neutral
    sparkline: List[float]

class DashboardSummaryResponse(BaseModel):
    greeting: str = "Good morning, Founder"
    subtitle: str = "Here is what is happening across sales and operations today."
    kpis: Dict[str, KpiMetric]
    ai_recommendation: Dict[str, Any]
    data_health_check: Dict[str, Any]
    sales_pipeline_by_stage: List[Dict[str, Any]]
    pipeline_by_sector: List[Dict[str, Any]]
    project_execution_status: List[Dict[str, Any]]
    sales_vs_execution_comparison: List[Dict[str, Any]]
    data_quality: DataQualitySummary

class SalesDashboardResponse(BaseModel):
    kpis: Dict[str, KpiMetric]
    top_opportunities: List[Dict[str, Any]]
    pipeline_by_stage: List[Dict[str, Any]]
    recent_won_deals: List[Dict[str, Any]]
    data_quality: DataQualitySummary

class OperationsDashboardResponse(BaseModel):
    kpis: Dict[str, KpiMetric]
    execution_status_breakdown: List[Dict[str, Any]]
    work_orders_by_sector: List[Dict[str, Any]]
    workload_by_nature: List[Dict[str, Any]]
    delayed_projects: List[Dict[str, Any]]
    data_quality: DataQualitySummary

class FinancialDashboardResponse(BaseModel):
    kpis: Dict[str, KpiMetric]
    billing_status_breakdown: List[Dict[str, Any]]
    receivables_by_sector: List[Dict[str, Any]]
    collection_progress: List[Dict[str, Any]]
    unbilled_summary: List[Dict[str, Any]]
    data_quality: DataQualitySummary

class ChatQueryRequest(BaseModel):
    query: str

class ChatQueryResponse(BaseModel):
    query: str
    intent: str
    executive_summary: str
    key_insights: List[str]
    actionable_guidance: str
    supporting_metrics: List[Dict[str, Any]]
    risks: List[str]
    recommendations: List[str]
    sources: List[str]
    data_quality_warnings: List[str]

class LeadershipUpdateRequest(BaseModel):
    time_frame: Optional[str] = "Q1 2026"

class LeadershipUpdateResponse(BaseModel):
    title: str
    date: str
    executive_summary: str
    sales_highlights: List[str]
    operations_highlights: List[str]
    financial_overview: List[str]
    critical_risks: List[str]
    strategic_recommendations: List[str]
    data_health_note: str

class NotificationItem(BaseModel):
    id: str
    title: str
    message: str
    timestamp: str
    type: str  # warning, info, success, alert
    read: bool = False
    link: Optional[str] = None

class NotificationsResponse(BaseModel):
    unread_count: int
    total_count: int
    notifications: List[NotificationItem]

class UserProfileResponse(BaseModel):
    id: str = "USR_001"
    name: str = "Founder / CEO"
    email: str = "founder@skylarkdrones.com"
    role: str = "Founder & Chief Executive Officer"
    company: str = "Skylark Drones"
    avatar_initials: str = "F"
    active_workspace: str = "Production Board (Monday.com)"
    deals_board_id: str = "DEALS_FY26"
    work_orders_board_id: str = "WORK_ORDERS_FY26"
    notifications_enabled: bool = True

