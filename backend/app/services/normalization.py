import pandas as pd
import numpy as np
from typing import List, Dict, Tuple
from app.schemas.models import DealItem, WorkOrderItem

from app.config import settings

SECTOR_MAPPING = {
    'renewables': 'Renewables',
    'renewable': 'Renewables',
    'mining': 'Mining',
    'railways': 'Railways',
    'railway': 'Railways',
    'powerline': 'Powerline',
    'power': 'Powerline',
    'construction': 'Construction',
    'enterprise saas': 'Enterprise SaaS',
    'saas': 'Enterprise SaaS',
    'energy': 'Energy & Infra',
    'energy & infra': 'Energy & Infra',
    'fintech': 'Fintech Corp',
    'healthcare': 'Healthcare',
    'dsp': 'Others',
    'tender': 'Others',
    'security and surveillance': 'Others',
    'aviation': 'Others',
    'manufacturing': 'Others',
    'others': 'Others',
    'other': 'Others'
}

def get_probability_weights() -> Dict[str, float]:
    """Returns configurable closure probability weight assumptions."""
    return {
        'high': settings.HIGH_PROBABILITY_WEIGHT,
        'medium': settings.MEDIUM_PROBABILITY_WEIGHT,
        'low': settings.LOW_PROBABILITY_WEIGHT,
        'unknown': settings.MEDIUM_PROBABILITY_WEIGHT
    }


def normalize_sector(raw_sector: str) -> str:
    if not isinstance(raw_sector, str) or pd.isna(raw_sector):
        return 'Others'
    clean = raw_sector.strip().lower()
    return SECTOR_MAPPING.get(clean, 'Others')

def parse_float(val: any, default: float = 0.0) -> float:
    if pd.isna(val) or val is None:
        return default
    try:
        if isinstance(val, str):
            clean_str = val.replace(',', '').replace('₹', '').replace('Rs', '').strip()
            return float(clean_str)
        return float(val)
    except (ValueError, TypeError):
        return default

def parse_date_str(val: any) -> str | None:
    if pd.isna(val) or val is None or str(val).strip().lower() in ['nan', 'nat', 'none', '']:
        return None
    try:
        dt = pd.to_datetime(val, errors='coerce')
        if pd.isna(dt):
            return None
        return dt.strftime('%Y-%m-%d')
    except Exception:
        return None

def normalize_deals_df(df_raw: pd.DataFrame) -> Tuple[pd.DataFrame, List[DealItem]]:
    df = df_raw.copy()
    
    # Filter out header artifact rows
    if 'Deal Status' in df.columns:
        df = df[df['Deal Status'] != 'Deal Status']
    if 'Deal Stage' in df.columns:
        df = df[df['Deal Stage'] != 'Deal Stage']

    deals: List[DealItem] = []
    
    for idx, row in df.iterrows():
        deal_name = str(row.get('Deal Name', '')).strip()
        if not deal_name or deal_name.lower() in ['nan', 'none']:
            continue

        raw_status = str(row.get('Deal Status', 'Open')).strip()
        status_upper = raw_status.upper()
        if 'WON' in status_upper:
            status = 'WON'
        elif 'DEAD' in status_upper or 'LOST' in status_upper:
            status = 'DEAD'
        elif 'HOLD' in status_upper:
            status = 'ON_HOLD'
        elif 'OPEN' in status_upper or 'LEAD' in status_upper or 'PROPOSAL' in status_upper:
            status = 'OPEN'
        else:
            status = 'OPEN'

        raw_prob = str(row.get('Closure Probability', 'Medium')).strip()
        prob_clean = raw_prob.capitalize() if raw_prob.lower() in ['high', 'medium', 'low'] else 'Medium'
        weight = get_probability_weights().get(prob_clean.lower(), settings.MEDIUM_PROBABILITY_WEIGHT)

        val = parse_float(row.get('Masked Deal value', 0.0))
        sector = normalize_sector(row.get('Sector/service', 'Others'))
        stage = str(row.get('Deal Stage', 'Lead')).strip()

        item = DealItem(
            deal_name=deal_name,
            owner_code=str(row.get('Owner code', 'OWNER_001')).strip(),
            client_code=str(row.get('Client Code', 'COMPANY_UNKNOWN')).strip(),
            deal_status=status,
            close_date_actual=parse_date_str(row.get('Close Date (A)')),
            closure_probability=prob_clean,
            closure_probability_weight=weight,
            deal_value=val,
            tentative_close_date=parse_date_str(row.get('Tentative Close Date')),
            deal_stage=stage,
            product_deal=str(row.get('Product deal', '')) if pd.notna(row.get('Product deal')) else None,
            sector=sector,
            created_date=parse_date_str(row.get('Created Date'))
        )
        deals.append(item)

    df_normalized = pd.DataFrame([d.model_dump() for d in deals])
    return df_normalized, deals

def normalize_work_orders_df(df_raw: pd.DataFrame) -> Tuple[pd.DataFrame, List[WorkOrderItem]]:
    df = df_raw.copy()
    
    # Filter header artifacts
    if 'Execution Status' in df.columns:
        df = df[df['Execution Status'] != 'Execution Status']

    work_orders: List[WorkOrderItem] = []

    for idx, row in df.iterrows():
        deal_name = str(row.get('Deal name masked', '')).strip()
        if not deal_name or deal_name.lower() in ['nan', 'none']:
            continue

        exec_status = str(row.get('Execution Status', 'Ongoing')).strip()
        if not exec_status or exec_status.lower() in ['nan', 'none']:
            exec_status = 'Ongoing'

        billing_status = str(row.get('Billing Status', 'Not Billed Yet')).strip()
        if not billing_status or billing_status.lower() in ['nan', 'none']:
            billing_status = 'Update Required'

        sector = normalize_sector(row.get('Sector', 'Others'))

        item = WorkOrderItem(
            deal_name_masked=deal_name,
            customer_name_code=str(row.get('Customer Name Code', '')).strip(),
            serial_number=str(row.get('Serial #', '')).strip(),
            nature_of_work=str(row.get('Nature of Work', 'One time Project')).strip(),
            last_executed_month=str(row.get('Last executed month of recurring project', '')) if pd.notna(row.get('Last executed month of recurring project')) else None,
            execution_status=exec_status,
            data_delivery_date=parse_date_str(row.get('Data Delivery Date')),
            date_of_po_loi=parse_date_str(row.get('Date of PO/LOI')),
            document_type=str(row.get('Document Type', 'Purchase Order')).strip(),
            probable_start_date=parse_date_str(row.get('Probable Start Date')),
            probable_end_date=parse_date_str(row.get('Probable End Date')),
            bd_kam_code=str(row.get('BD/KAM Personnel code', 'OWNER_001')).strip(),
            sector=sector,
            type_of_work=str(row.get('Type of Work', '')).strip() if pd.notna(row.get('Type of Work')) else None,
            has_skylark_software=str(row.get('Is any Skylark software platform part of the client deliverables in this deal?', '')).strip().upper() not in ['NONE', 'NO', 'NAN', ''],
            last_invoice_date=parse_date_str(row.get('Last invoice date')),
            latest_invoice_no=str(row.get('latest invoice no.', '')) if pd.notna(row.get('latest invoice no.')) else None,
            amount_excl_gst=parse_float(row.get('Amount in Rupees (Excl of GST) (Masked)', 0.0)),
            amount_incl_gst=parse_float(row.get('Amount in Rupees (Incl of GST) (Masked)', 0.0)),
            billed_value_excl_gst=parse_float(row.get('Billed Value in Rupees (Excl of GST.) (Masked)', 0.0)),
            billed_value_incl_gst=parse_float(row.get('Billed Value in Rupees (Incl of GST.) (Masked)', 0.0)),
            collected_amount_incl_gst=parse_float(row.get('Collected Amount in Rupees (Incl of GST.) (Masked)', 0.0)),
            to_be_billed_excl_gst=parse_float(row.get('Amount to be billed in Rs. (Exl. of GST) (Masked)', 0.0)),
            to_be_billed_incl_gst=parse_float(row.get('Amount to be billed in Rs. (Incl. of GST) (Masked)', 0.0)),
            amount_receivable=parse_float(row.get('Amount Receivable (Masked)', 0.0)),
            billing_status=billing_status,
            collection_status=str(row.get('Collection status', '')) if pd.notna(row.get('Collection status')) else None,
            wo_status_billed=str(row.get('WO Status (billed)', '')) if pd.notna(row.get('WO Status (billed)')) else None
        )
        work_orders.append(item)

    df_normalized = pd.DataFrame([w.model_dump() for w in work_orders])
    return df_normalized, work_orders
