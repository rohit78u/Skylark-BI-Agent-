export interface KpiMetric {
  title: string;
  value: string;
  raw_value: number;
  badge: string;
  badge_type: 'positive' | 'warning' | 'negative' | 'neutral';
  sparkline: number[];
}

export interface DataQualityWarning {
  id: string;
  category: string;
  title: string;
  description: string;
  severity: 'high' | 'medium' | 'low';
  impact: string;
  affected_count: number;
  action_prompt: string;
}

export interface DataQualitySummary {
  completeness_score: number;
  total_warnings: number;
  warnings: DataQualityWarning[];
}

export interface DashboardSummaryResponse {
  greeting: string;
  subtitle: string;
  kpis: Record<string, KpiMetric>;
  ai_recommendation: {
    title: string;
    badges: string[];
    key_insight: string;
    bottleneck_risk: string;
    recommendation: string;
    link_text: string;
  };
  data_health_check: {
    title: string;
    subtitle: string;
    impact_callout: string;
    link_text: string;
  };
  sales_pipeline_by_stage: Array<{
    label: string;
    value: string;
    raw_value: number;
    count?: number;
  }>;
  pipeline_by_sector: Array<{
    label: string;
    value: string;
    raw_value: number;
  }>;
  project_execution_status: Array<{
    label: string;
    value: string;
    raw_value: number;
    color: string;
  }>;
  sales_vs_execution_comparison: Array<{
    label: string;
    value: string;
    raw_value: number;
  }>;
  data_quality: DataQualitySummary;
}

export interface SalesDashboardResponse {
  kpis: Record<string, KpiMetric>;
  top_opportunities: Array<{
    deal_name: string;
    client_code: string;
    sector: string;
    stage: string;
    value: number;
    value_fmt: string;
  }>;
  pipeline_by_stage: Array<{
    stage: string;
    count: number;
    value: number;
    value_fmt: string;
  }>;
  recent_won_deals: Array<{
    deal_name: string;
    client_code: string;
    sector: string;
    value: number;
    value_fmt: string;
    status: string;
    date: string;
  }>;
  data_quality: DataQualitySummary;
}

export interface OperationsDashboardResponse {
  kpis: Record<string, KpiMetric>;
  execution_status_breakdown: Array<{
    status: string;
    count: number;
  }>;
  work_orders_by_sector: Array<{
    sector: string;
    count: number;
    value: number;
    value_fmt: string;
  }>;
  workload_by_nature: Array<{
    nature: string;
    count: number;
  }>;
  delayed_projects: Array<{
    deal_name: string;
    customer_code: string;
    sector: string;
    status: string;
    value: number;
    value_fmt: string;
  }>;
  data_quality: DataQualitySummary;
}

export interface FinancialDashboardResponse {
  kpis: Record<string, KpiMetric>;
  billing_status_breakdown: Array<{
    status: string;
    count: number;
    value: number;
    value_fmt: string;
  }>;
  receivables_by_sector: Array<{
    sector: string;
    receivables: number;
    receivables_fmt: string;
    billed: number;
    billed_fmt: string;
  }>;
  data_quality: DataQualitySummary;
}

export interface ChatQueryResponse {
  query: string;
  intent: string;
  executive_summary: string;
  key_insights: string[];
  actionable_guidance: string;
  supporting_metrics: Array<{
    title: string;
    value: string;
    highlight: string;
  }>;
  risks: string[];
  recommendations: string[];
  sources: string[];
  data_quality_warnings: string[];
}

export interface LeadershipUpdateResponse {
  title: string;
  date: string;
  executive_summary: string;
  sales_highlights: string[];
  operations_highlights: string[];
  financial_overview: string[];
  critical_risks: string[];
  strategic_recommendations: string[];
  data_health_note: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  type: 'warning' | 'info' | 'success' | 'alert';
  read: boolean;
  link?: string;
}

export interface NotificationsResponse {
  unread_count: number;
  total_count: number;
  notifications: NotificationItem[];
}

export interface UserProfileResponse {
  id: string;
  name: string;
  email: string;
  role: string;
  company: string;
  avatar_initials: string;
  active_workspace: string;
  deals_board_id: string;
  work_orders_board_id: string;
  notifications_enabled: boolean;
}

