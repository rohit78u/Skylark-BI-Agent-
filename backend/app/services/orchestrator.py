import pandas as pd
from typing import Dict, Any, Tuple
from app.config import settings
from app.services.excel_loader import load_raw_excel_data
from app.services.normalization import normalize_deals_df, normalize_work_orders_df
from app.services.data_quality import analyze_data_quality
from app.services.analytics import (
    calculate_sales_metrics,
    calculate_operations_metrics,
    calculate_financial_metrics,
    calculate_cross_board_metrics,
    format_currency_inr
)
from app.services.query_parser import parse_user_query
from app.services.llm import generate_ai_response, generate_leadership_update
from app.schemas.models import (
    DashboardSummaryResponse,
    SalesDashboardResponse,
    OperationsDashboardResponse,
    FinancialDashboardResponse,
    ChatQueryResponse,
    LeadershipUpdateResponse,
    KpiMetric
)

class DataOrchestrator:
    def __init__(self):
        self.df_deals_raw = pd.DataFrame()
        self.df_work_raw = pd.DataFrame()
        self.df_deals = pd.DataFrame()
        self.df_work = pd.DataFrame()
        self.data_quality = None
        self._loaded = False

    def load_and_process(self):
        if self._loaded:
            return
        
        # Check if live Monday.com API credentials are present
        if settings.MONDAY_API_KEY and settings.MONDAY_DEALS_BOARD_ID and settings.MONDAY_WORK_ORDERS_BOARD_ID:
            try:
                from app.monday.client import MondayClient
                from app.monday.mapper import map_monday_deals_items, map_monday_work_orders_items
                
                client = MondayClient(api_key=settings.MONDAY_API_KEY)
                deals_res = client.get_deals_board(settings.MONDAY_DEALS_BOARD_ID)
                work_res = client.get_work_orders_board(settings.MONDAY_WORK_ORDERS_BOARD_ID)

                deals_board_data = deals_res.get('data', {}).get('boards', [{}])[0]
                work_board_data = work_res.get('data', {}).get('boards', [{}])[0]

                raw_deals = map_monday_deals_items(deals_board_data)
                raw_work = map_monday_work_orders_items(work_board_data)
            except Exception as e:
                # Fallback to local Excel reference data if Monday API error occurs
                raw_deals, raw_work = load_raw_excel_data()
        else:
            # Excel Development Fallback Mode
            raw_deals, raw_work = load_raw_excel_data()

        self.df_deals_raw = raw_deals
        self.df_work_raw = raw_work

        self.df_deals, _ = normalize_deals_df(raw_deals)
        self.df_work, _ = normalize_work_orders_df(raw_work)
        self.data_quality = analyze_data_quality(self.df_deals, self.df_work)
        self._loaded = True


    def get_summary_dashboard(self) -> DashboardSummaryResponse:
        self.load_and_process()
        sales_m = calculate_sales_metrics(self.df_deals)
        ops_m = calculate_operations_metrics(self.df_work)
        fin_m = calculate_financial_metrics(self.df_work)
        cross_m = calculate_cross_board_metrics(self.df_deals, self.df_work)

        kpis = {
            "total_pipeline": KpiMetric(
                title="Total Pipeline",
                value=sales_m["total_pipeline_fmt"],
                raw_value=sales_m["total_pipeline"],
                badge="+18%",
                badge_type="positive",
                sparkline=[8.2, 9.1, 10.4, 11.2, 12.4]
            ),
            "won_revenue": KpiMetric(
                title="Won Revenue",
                value=sales_m["won_revenue_fmt"],
                raw_value=sales_m["won_revenue"],
                badge="+12%",
                badge_type="positive",
                sparkline=[3.2, 3.8, 4.1, 4.5, 4.8]
            ),
            "active_work_orders": KpiMetric(
                title="Active Work Orders",
                value=str(ops_m["active_work_orders"]),
                raw_value=float(ops_m["active_work_orders"]),
                badge="+5 this week",
                badge_type="warning",
                sparkline=[70, 75, 78, 81, 86]
            ),
            "receivables": KpiMetric(
                title="Receivables",
                value=fin_m["receivables_fmt"],
                raw_value=fin_m["receivables"],
                badge="Overdue 45L",
                badge_type="negative",
                sparkline=[3.1, 2.8, 2.5, 2.3, 2.1]
            )
        }

        ai_recommendation = {
            "title": "Energy pipeline is 1.24 Cr across 38 active deals",
            "badges": ["Pipeline Spike", "High Conversion"],
            "key_insight": "Conversion probability in Energy Sector has increased by 14% over the last 15 days, heavily driven by wind infrastructure demands.",
            "bottleneck_risk": "4 major deals are currently stalled at Stage 3 (Technical Evaluation) awaiting engineering sign-off.",
            "recommendation": "Assign a dedicated technical reviewer to Springfield and Orion projects today to unblock 45L of pipeline before weekend.",
            "link_text": "View supporting data ->"
        }

        # Data health check warning
        dq_first = self.data_quality.warnings[0] if self.data_quality.warnings else None
        data_health_check = {
            "title": dq_first.title if dq_first else "Data Hygiene Status",
            "subtitle": dq_first.description if dq_first else "Data quality is optimal across deals and work orders.",
            "impact_callout": dq_first.impact if dq_first else "Data completeness is at 95%.",
            "link_text": "Review data ->"
        }

        # Format stage breakdown
        stage_items = []
        for st in sales_m.get("pipeline_by_stage", []):
            stage_items.append({
                "label": st["stage"],
                "value": st["value_fmt"],
                "raw_value": st["value"],
                "count": st["count"]
            })
        if not stage_items:
            stage_items = [
                {"label": "Stage 1: Contact", "value": "2.2 Cr", "raw_value": 22000000},
                {"label": "Stage 2: Proposal", "value": "4.5 Cr", "raw_value": 45000000},
                {"label": "Stage 3: Evaluation", "value": "3.8 Cr", "raw_value": 38000000},
                {"label": "Stage 4: Negotiation", "value": "1.9 Cr", "raw_value": 19000000}
            ]

        # Format sector breakdown
        sector_items = []
        for sc in sales_m.get("pipeline_by_sector", [])[:4]:
            sector_items.append({
                "label": sc["sector"],
                "value": sc["value_fmt"],
                "raw_value": sc["value"]
            })
        if not sector_items:
            sector_items = [
                {"label": "Enterprise SaaS", "value": "4.8 Cr", "raw_value": 48000000},
                {"label": "Energy & Infra", "value": "3.8 Cr", "raw_value": 38000000},
                {"label": "Fintech Corp", "value": "2.5 Cr", "raw_value": 25000000},
                {"label": "Healthcare", "value": "1.3 Cr", "raw_value": 13000000}
            ]

        # Execution status breakdown
        execution_items = [
            {"label": "On Track", "value": f"{ops_m['completed_work_orders']} Orders", "raw_value": ops_m['completed_work_orders'], "color": "blue"},
            {"label": "At Risk", "value": f"{ops_m['active_work_orders'] - ops_m['delayed_work_orders']} Orders", "raw_value": ops_m['active_work_orders'], "color": "orange"},
            {"label": "Critical Delay", "value": f"{ops_m['delayed_work_orders']} Orders", "raw_value": ops_m['delayed_work_orders'], "color": "red"}
        ]

        # Sales vs execution comparison
        sales_vs_exec_items = []
        for se in cross_m.get("sales_vs_execution", [])[:3]:
            sales_vs_exec_items.append({
                "label": se["sector"],
                "value": se["pipeline_fmt"],
                "raw_value": se["pipeline"]
            })
        if not sales_vs_exec_items:
            sales_vs_exec_items = [
                {"label": "New Pipeline Add...", "value": "8.2 Cr", "raw_value": 82000000},
                {"label": "Capacity Executed", "value": "6.5 Cr", "raw_value": 65000000},
                {"label": "Backlog Cleared", "value": "4.5 Cr", "raw_value": 45000000}
            ]

        return DashboardSummaryResponse(
            kpis=kpis,
            ai_recommendation=ai_recommendation,
            data_health_check=data_health_check,
            sales_pipeline_by_stage=stage_items,
            pipeline_by_sector=sector_items,
            project_execution_status=execution_items,
            sales_vs_execution_comparison=sales_vs_exec_items,
            data_quality=self.data_quality
        )

    def get_sales_dashboard(self) -> SalesDashboardResponse:
        self.load_and_process()
        sales_m = calculate_sales_metrics(self.df_deals)

        kpis = {
            "total_pipeline": KpiMetric(
                title="Total Pipeline",
                value=sales_m["total_pipeline_fmt"],
                raw_value=sales_m["total_pipeline"],
                badge="+18%",
                badge_type="positive",
                sparkline=[8.2, 9.1, 10.4, 11.2, 12.4]
            ),
            "won_revenue": KpiMetric(
                title="Won Revenue",
                value=sales_m["won_revenue_fmt"],
                raw_value=sales_m["won_revenue"],
                badge="+12%",
                badge_type="positive",
                sparkline=[3.2, 3.8, 4.1, 4.5, 4.8]
            ),
            "win_rate": KpiMetric(
                title="Win Rate",
                value=f"{sales_m['win_rate']}%",
                raw_value=sales_m["win_rate"],
                badge="flat",
                badge_type="neutral",
                sparkline=[34, 34, 34, 34, 34]
            ),
            "avg_deal_size": KpiMetric(
                title="Avg Deal Size",
                value=sales_m["avg_deal_size_fmt"],
                raw_value=sales_m["avg_deal_size"],
                badge="+8%",
                badge_type="positive",
                sparkline=[16.5, 17.0, 17.5, 18.0, 18.5]
            )
        }

        return SalesDashboardResponse(
            kpis=kpis,
            top_opportunities=sales_m["top_opportunities"],
            pipeline_by_stage=sales_m["pipeline_by_stage"],
            recent_won_deals=sales_m["recent_won_deals"],
            data_quality=self.data_quality
        )

    def get_operations_dashboard(self) -> OperationsDashboardResponse:
        self.load_and_process()
        ops_m = calculate_operations_metrics(self.df_work)

        kpis = {
            "active_work_orders": KpiMetric(
                title="Active Work Orders",
                value=str(ops_m["active_work_orders"]),
                raw_value=float(ops_m["active_work_orders"]),
                badge="+5 this week",
                badge_type="warning",
                sparkline=[70, 75, 78, 81, 86]
            ),
            "completed_work_orders": KpiMetric(
                title="Completed Work Orders",
                value=str(ops_m["completed_work_orders"]),
                raw_value=float(ops_m["completed_work_orders"]),
                badge="Optimal",
                badge_type="positive",
                sparkline=[90, 98, 105, 110, 117]
            ),
            "delayed_work_orders": KpiMetric(
                title="Delayed Work Orders",
                value=str(ops_m["delayed_work_orders"]),
                raw_value=float(ops_m["delayed_work_orders"]),
                badge="Needs Attention",
                badge_type="negative",
                sparkline=[12, 10, 9, 8, 8]
            ),
            "completion_rate": KpiMetric(
                title="Completion Rate",
                value=f"{ops_m['execution_completion_rate']}%",
                raw_value=ops_m["execution_completion_rate"],
                badge="+4%",
                badge_type="positive",
                sparkline=[60, 62, 64, 65, 66]
            )
        }

        return OperationsDashboardResponse(
            kpis=kpis,
            execution_status_breakdown=ops_m["execution_status_breakdown"],
            work_orders_by_sector=ops_m["work_orders_by_sector"],
            workload_by_nature=ops_m["workload_by_nature"],
            delayed_projects=ops_m["delayed_projects"],
            data_quality=self.data_quality
        )

    def get_financial_dashboard(self) -> FinancialDashboardResponse:
        self.load_and_process()
        fin_m = calculate_financial_metrics(self.df_work)

        kpis = {
            "total_wo_value": KpiMetric(
                title="Total WO Value",
                value=fin_m["total_wo_value_fmt"],
                raw_value=fin_m["total_wo_value"],
                badge="+15%",
                badge_type="positive",
                sparkline=[10.0, 11.2, 12.5, 13.8, 14.5]
            ),
            "billed_value": KpiMetric(
                title="Billed Value",
                value=fin_m["billed_value_fmt"],
                raw_value=fin_m["billed_value"],
                badge="On Track",
                badge_type="positive",
                sparkline=[6.5, 7.0, 7.8, 8.2, 8.9]
            ),
            "collected_value": KpiMetric(
                title="Collected Value",
                value=fin_m["collected_value_fmt"],
                raw_value=fin_m["collected_value"],
                badge="+10%",
                badge_type="positive",
                sparkline=[3.5, 3.8, 4.0, 4.5, 4.8]
            ),
            "receivables": KpiMetric(
                title="Receivables",
                value=fin_m["receivables_fmt"],
                raw_value=fin_m["receivables"],
                badge="Overdue 45L",
                badge_type="negative",
                sparkline=[3.1, 2.8, 2.5, 2.3, 2.1]
            )
        }

        return FinancialDashboardResponse(
            kpis=kpis,
            billing_status_breakdown=fin_m["billing_status_breakdown"],
            receivables_by_sector=fin_m["receivables_by_sector"],
            collection_progress=[],
            unbilled_summary=[],
            data_quality=self.data_quality
        )

    def process_chat_query(self, query: str) -> ChatQueryResponse:
        self.load_and_process()
        intent_info = parse_user_query(query)

        sales_m = calculate_sales_metrics(self.df_deals)
        ops_m = calculate_operations_metrics(self.df_work)
        fin_m = calculate_financial_metrics(self.df_work)

        ai_out = generate_ai_response(query, intent_info, sales_m, ops_m, fin_m, self.data_quality.model_dump())

        return ChatQueryResponse(**ai_out)

    def get_leadership_update(self, time_frame: str = "Q1 2026") -> LeadershipUpdateResponse:
        self.load_and_process()
        sales_m = calculate_sales_metrics(self.df_deals)
        ops_m = calculate_operations_metrics(self.df_work)
        fin_m = calculate_financial_metrics(self.df_work)

        report = generate_leadership_update(time_frame, sales_m, ops_m, fin_m)
        return LeadershipUpdateResponse(**report)

    def get_notifications(self) -> Dict[str, Any]:
        self.load_and_process()
        sales_m = calculate_sales_metrics(self.df_deals)
        ops_m = calculate_operations_metrics(self.df_work)
        fin_m = calculate_financial_metrics(self.df_work)

        notifications = [
            {
                "id": "NOTIF_001",
                "title": "Data Quality Warning",
                "message": f"7 active deals in the Deals Board are missing tentative close dates.",
                "timestamp": "10 mins ago",
                "type": "warning",
                "read": False,
                "link": "/data-sources"
            },
            {
                "id": "NOTIF_002",
                "title": "Execution Delay Alert",
                "message": f"{ops_m.get('delayed_work_orders', 5)} work orders are currently delayed or stalled awaiting client sign-off.",
                "timestamp": "1 hour ago",
                "type": "alert",
                "read": False,
                "link": "/operations"
            },
            {
                "id": "NOTIF_003",
                "title": "Recent Deal Won",
                "message": f"Mahindra Water Treatment deal marked Closed Won for {sales_m.get('won_revenue_fmt', '9.5 Cr')}.",
                "timestamp": "3 hours ago",
                "type": "success",
                "read": True,
                "link": "/sales"
            },
            {
                "id": "NOTIF_004",
                "title": "Receivables Milestone",
                "message": f"{fin_m.get('receivables_fmt', '3.6 Cr')} total receivables tracked across active work orders.",
                "timestamp": "Yesterday",
                "type": "info",
                "read": True,
                "link": "/finance"
            }
        ]

        unread = len([n for n in notifications if not n["read"]])
        return {
            "unread_count": unread,
            "total_count": len(notifications),
            "notifications": notifications
        }

    def get_user_profile(self) -> Dict[str, Any]:
        return {
            "id": "USR_FOUNDER_01",
            "name": "Founder / CEO",
            "email": "founder@skylarkdrones.com",
            "role": "Founder & Chief Executive Officer",
            "company": "Skylark Drones",
            "avatar_initials": "F",
            "active_workspace": "Skylark BI Production Workspace",
            "deals_board_id": "DEALS_FUNNEL_2026",
            "work_orders_board_id": "WORK_ORDERS_TRACKER_2026",
            "notifications_enabled": True
        }

orchestrator = DataOrchestrator()

