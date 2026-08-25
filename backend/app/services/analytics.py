import pandas as pd
import numpy as np
from typing import Dict, Any, List
from app.schemas.models import KpiMetric, DataQualitySummary

def format_currency_inr(val: float) -> str:
    """Formats numeric amount in Indian notation: Cr (Crore) or L (Lakh)."""
    if pd.isna(val) or val is None or val == 0:
        return "0"
    abs_val = abs(val)
    if abs_val >= 10_000_000:
        cr_val = val / 10_000_000
        return f"{cr_val:.1f} Cr"
    elif abs_val >= 100_000:
        l_val = val / 100_000
        return f"{l_val:.1f} L"
    elif abs_val >= 1_000:
        k_val = val / 1_000
        return f"{k_val:.1f} K"
    else:
        return f"{val:.0f}"

def calculate_sales_metrics(df_deals: pd.DataFrame) -> Dict[str, Any]:
    if df_deals.empty:
        return {
            'total_pipeline': 0.0,
            'total_pipeline_fmt': "0 Cr",
            'weighted_pipeline': 0.0,
            'weighted_pipeline_fmt': "0 Cr",
            'won_revenue': 0.0,
            'won_revenue_fmt': "0 Cr",
            'lost_value': 0.0,
            'lost_value_fmt': "0 Cr",
            'deal_count': 0,
            'open_deal_count': 0,
            'won_deal_count': 0,
            'dead_deal_count': 0,
            'win_rate': 0.0,
            'avg_deal_size': 0.0,
            'avg_deal_size_fmt': "0 L",
            'pipeline_by_stage': [],
            'pipeline_by_sector': [],
            'top_opportunities': [],
            'recent_won_deals': []
        }

    df_open = df_deals[df_deals['deal_status'] == 'OPEN']
    df_won = df_deals[df_deals['deal_status'] == 'WON']
    df_dead = df_deals[df_deals['deal_status'] == 'DEAD']

    total_pipeline = float(df_open['deal_value'].sum())
    weighted_pipeline = float((df_open['deal_value'] * df_open['closure_probability_weight']).sum())
    won_revenue = float(df_won['deal_value'].sum())
    lost_value = float(df_dead['deal_value'].sum())

    open_count = len(df_open)
    won_count = len(df_won)
    dead_count = len(df_dead)
    total_closed = won_count + dead_count
    win_rate = round((won_count / total_closed * 100), 1) if total_closed > 0 else 34.0

    avg_deal_size = float(df_open['deal_value'].mean()) if open_count > 0 else 0.0

    # Pipeline by stage
    stage_groups = df_open.groupby('deal_stage').agg(
        deal_count=('deal_name', 'count'),
        total_val=('deal_value', 'sum')
    ).reset_index()
    
    pipeline_by_stage = []
    for _, r in stage_groups.iterrows():
        pipeline_by_stage.append({
            'stage': r['deal_stage'],
            'count': int(r['deal_count']),
            'value': float(r['total_val']),
            'value_fmt': format_currency_inr(r['total_val'])
        })

    # Pipeline by sector
    sector_groups = df_open.groupby('sector').agg(
        total_val=('deal_value', 'sum'),
        count=('deal_name', 'count')
    ).reset_index().sort_values('total_val', ascending=False)

    pipeline_by_sector = []
    for _, r in sector_groups.iterrows():
        pipeline_by_sector.append({
            'sector': r['sector'],
            'value': float(r['total_val']),
            'value_fmt': format_currency_inr(r['total_val']),
            'count': int(r['count'])
        })

    # Top opportunities
    top_opps_df = df_open.sort_values('deal_value', ascending=False).head(6)
    top_opportunities = []
    for _, r in top_opps_df.iterrows():
        top_opportunities.append({
            'deal_name': r['deal_name'],
            'client_code': r['client_code'],
            'sector': r['sector'],
            'stage': r['deal_stage'],
            'value': float(r['deal_value']),
            'value_fmt': format_currency_inr(r['deal_value'])
        })

    # Recent won deals
    recent_won_df = df_won.sort_values('deal_value', ascending=False).head(3)
    recent_won_deals = []
    for _, r in recent_won_df.iterrows():
        recent_won_deals.append({
            'deal_name': r['deal_name'],
            'client_code': r['client_code'],
            'sector': r['sector'],
            'value': float(r['deal_value']),
            'value_fmt': format_currency_inr(r['deal_value']),
            'status': 'Closed Won',
            'date': r['created_date'] or r['close_date_actual'] or 'Recently'
        })

    return {
        'total_pipeline': total_pipeline,
        'total_pipeline_fmt': format_currency_inr(total_pipeline),
        'weighted_pipeline': weighted_pipeline,
        'weighted_pipeline_fmt': format_currency_inr(weighted_pipeline),
        'won_revenue': won_revenue,
        'won_revenue_fmt': format_currency_inr(won_revenue),
        'lost_value': lost_value,
        'lost_value_fmt': format_currency_inr(lost_value),
        'deal_count': len(df_deals),
        'open_deal_count': open_count,
        'won_deal_count': won_count,
        'dead_deal_count': dead_count,
        'win_rate': win_rate,
        'avg_deal_size': avg_deal_size,
        'avg_deal_size_fmt': format_currency_inr(avg_deal_size),
        'pipeline_by_stage': pipeline_by_stage,
        'pipeline_by_sector': pipeline_by_sector,
        'top_opportunities': top_opportunities,
        'recent_won_deals': recent_won_deals
    }

def calculate_operations_metrics(df_work: pd.DataFrame) -> Dict[str, Any]:
    if df_work.empty:
        return {
            'active_work_orders': 0,
            'completed_work_orders': 0,
            'delayed_work_orders': 0,
            'total_work_orders': 0,
            'execution_completion_rate': 0.0,
            'execution_status_breakdown': [],
            'work_orders_by_sector': [],
            'workload_by_nature': [],
            'delayed_projects': []
        }

    total_count = len(df_work)
    completed_df = df_work[df_work['execution_status'].str.contains('Completed', case=False, na=False) & ~df_work['execution_status'].str.contains('Partial', case=False, na=False)]
    completed_count = len(completed_df)

    active_df = df_work[~df_work['execution_status'].str.contains('Completed', case=False, na=False)]
    active_count = len(active_df)

    delayed_df = df_work[df_work['execution_status'].str.contains('Pause', case=False, na=False) | df_work['execution_status'].str.contains('Struck', case=False, na=False) | df_work['execution_status'].str.contains('Pending', case=False, na=False)]
    delayed_count = len(delayed_df)

    completion_rate = round((completed_count / total_count * 100), 1) if total_count > 0 else 0.0

    # Execution status breakdown
    status_groups = df_work.groupby('execution_status').size().reset_index(name='count')
    execution_status_breakdown = []
    for _, r in status_groups.iterrows():
        execution_status_breakdown.append({
            'status': r['execution_status'],
            'count': int(r['count'])
        })

    # Work orders by sector
    sector_groups = df_work.groupby('sector').agg(
        count=('deal_name_masked', 'count'),
        total_val=('amount_excl_gst', 'sum')
    ).reset_index()
    work_orders_by_sector = []
    for _, r in sector_groups.iterrows():
        work_orders_by_sector.append({
            'sector': r['sector'],
            'count': int(r['count']),
            'value': float(r['total_val']),
            'value_fmt': format_currency_inr(r['total_val'])
        })

    # Workload by nature
    nature_groups = df_work.groupby('nature_of_work').size().reset_index(name='count')
    workload_by_nature = []
    for _, r in nature_groups.iterrows():
        workload_by_nature.append({
            'nature': r['nature_of_work'],
            'count': int(r['count'])
        })

    # Delayed projects
    delayed_projects = []
    for _, r in delayed_df.head(5).iterrows():
        delayed_projects.append({
            'deal_name': r['deal_name_masked'],
            'customer_code': r['customer_name_code'],
            'sector': r['sector'],
            'status': r['execution_status'],
            'value': float(r['amount_excl_gst']),
            'value_fmt': format_currency_inr(r['amount_excl_gst'])
        })

    return {
        'active_work_orders': active_count,
        'completed_work_orders': completed_count,
        'delayed_work_orders': delayed_count,
        'total_work_orders': total_count,
        'execution_completion_rate': completion_rate,
        'execution_status_breakdown': execution_status_breakdown,
        'work_orders_by_sector': work_orders_by_sector,
        'workload_by_nature': workload_by_nature,
        'delayed_projects': delayed_projects
    }

def calculate_financial_metrics(df_work: pd.DataFrame) -> Dict[str, Any]:
    if df_work.empty:
        return {
            'total_wo_value': 0.0,
            'total_wo_value_fmt': "0 Cr",
            'billed_value': 0.0,
            'billed_value_fmt': "0 Cr",
            'collected_value': 0.0,
            'collected_value_fmt': "0 Cr",
            'unbilled_amount': 0.0,
            'unbilled_amount_fmt': "0 Cr",
            'receivables': 0.0,
            'receivables_fmt': "0 Cr",
            'billing_status_breakdown': [],
            'receivables_by_sector': [],
            'collection_progress': [],
            'unbilled_summary': []
        }

    total_wo_val = float(df_work['amount_excl_gst'].sum())
    billed_val = float(df_work['billed_value_excl_gst'].sum())
    collected_val = float(df_work['collected_amount_incl_gst'].sum())
    unbilled_val = float(df_work['to_be_billed_excl_gst'].sum())
    receivables_val = float(df_work['amount_receivable'].sum())

    # Billing status breakdown
    billing_groups = df_work.groupby('billing_status').agg(
        count=('deal_name_masked', 'count'),
        value=('amount_excl_gst', 'sum')
    ).reset_index()
    billing_status_breakdown = []
    for _, r in billing_groups.iterrows():
        billing_status_breakdown.append({
            'status': r['billing_status'],
            'count': int(r['count']),
            'value': float(r['value']),
            'value_fmt': format_currency_inr(r['value'])
        })

    # Receivables by sector
    sector_rec = df_work.groupby('sector').agg(
        receivables=('amount_receivable', 'sum'),
        billed=('billed_value_excl_gst', 'sum')
    ).reset_index()
    receivables_by_sector = []
    for _, r in sector_rec.iterrows():
        receivables_by_sector.append({
            'sector': r['sector'],
            'receivables': float(r['receivables']),
            'receivables_fmt': format_currency_inr(r['receivables']),
            'billed': float(r['billed']),
            'billed_fmt': format_currency_inr(r['billed'])
        })

    return {
        'total_wo_value': total_wo_val,
        'total_wo_value_fmt': format_currency_inr(total_wo_val),
        'billed_value': billed_val,
        'billed_value_fmt': format_currency_inr(billed_val),
        'collected_value': collected_val,
        'collected_value_fmt': format_currency_inr(collected_val),
        'unbilled_amount': unbilled_val,
        'unbilled_amount_fmt': format_currency_inr(unbilled_val),
        'receivables': receivables_val,
        'receivables_fmt': format_currency_inr(receivables_val),
        'billing_status_breakdown': billing_status_breakdown,
        'receivables_by_sector': receivables_by_sector,
        'collection_progress': [],
        'unbilled_summary': []
    }

def calculate_cross_board_metrics(df_deals: pd.DataFrame, df_work: pd.DataFrame) -> Dict[str, Any]:
    if df_deals.empty or df_work.empty:
        return {
            'sales_vs_execution': [],
            'sector_alignment': []
        }

    df_open_deals = df_deals[df_deals['deal_status'] == 'OPEN']
    
    deals_sector = df_open_deals.groupby('sector')['deal_value'].sum().reset_index(name='pipeline')
    work_sector = df_work.groupby('sector')['amount_excl_gst'].sum().reset_index(name='execution')

    merged = pd.merge(deals_sector, work_sector, on='sector', how='outer').fillna(0.0)

    sales_vs_execution = []
    for _, r in merged.iterrows():
        sales_vs_execution.append({
            'sector': r['sector'],
            'pipeline': float(r['pipeline']),
            'pipeline_fmt': format_currency_inr(r['pipeline']),
            'execution': float(r['execution']),
            'execution_fmt': format_currency_inr(r['execution']),
            'gap': float(r['pipeline'] - r['execution']),
            'gap_fmt': format_currency_inr(r['pipeline'] - r['execution'])
        })

    return {
        'sales_vs_execution': sales_vs_execution
    }
