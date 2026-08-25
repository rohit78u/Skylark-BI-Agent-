import pytest
import pandas as pd
from app.services.normalization import normalize_deals_df, normalize_work_orders_df, normalize_sector
from app.services.analytics import calculate_sales_metrics, calculate_operations_metrics, calculate_financial_metrics
from app.services.data_quality import analyze_data_quality

def test_normalize_sector():
    assert normalize_sector('renewables') == 'Renewables'
    assert normalize_sector('MINING ') == 'Mining'
    assert normalize_sector('unknown_sector') == 'Others'
    assert normalize_sector(None) == 'Others'

def test_normalization_deals():
    df_raw = pd.DataFrame([{
        'Deal Name': 'Test Deal 1',
        'Owner code': 'OWNER_001',
        'Client Code': 'COMPANY001',
        'Deal Status': 'Won',
        'Closure Probability': 'High',
        'Masked Deal value': 1000000.0,
        'Deal Stage': 'G. Project Won',
        'Sector/service': 'Mining'
    }])
    df_norm, deals = normalize_deals_df(df_raw)
    assert len(deals) == 1
    assert deals[0].deal_status == 'WON'
    assert deals[0].sector == 'Mining'
    assert deals[0].deal_value == 1000000.0

def test_analytics_calculations():
    df_deals_raw = pd.DataFrame([
        {'Deal Name': 'D1', 'Deal Status': 'Open', 'Closure Probability': 'High', 'Masked Deal value': 10000000.0, 'Deal Stage': 'Lead', 'Sector/service': 'Renewables'},
        {'Deal Name': 'D2', 'Deal Status': 'Won', 'Closure Probability': 'High', 'Masked Deal value': 5000000.0, 'Deal Stage': 'Won', 'Sector/service': 'Renewables'}
    ])
    df_deals, _ = normalize_deals_df(df_deals_raw)
    sales_m = calculate_sales_metrics(df_deals)
    assert sales_m['total_pipeline'] == 10000000.0
    assert sales_m['won_revenue'] == 5000000.0
    assert sales_m['total_pipeline_fmt'] == "1.0 Cr"
    assert sales_m['won_revenue_fmt'] == "50.0 L"

def test_data_quality_analysis():
    df_deals_raw = pd.DataFrame([
        {'Deal Name': 'D1', 'Deal Status': 'Open', 'Closure Probability': 'High', 'Masked Deal value': 0.0, 'Deal Stage': 'Lead', 'Sector/service': 'Renewables'}
    ])
    df_deals, _ = normalize_deals_df(df_deals_raw)
    df_work = pd.DataFrame()
    dq = analyze_data_quality(df_deals, df_work)
    assert dq.total_warnings > 0
    warning_titles = [w.title for w in dq.warnings]
    assert any("unstated deal values" in t for t in warning_titles)
