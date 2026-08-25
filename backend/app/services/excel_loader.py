import os
import pandas as pd
from typing import Tuple
from app.config import settings

def load_raw_excel_data() -> Tuple[pd.DataFrame, pd.DataFrame]:
    """Loads raw pandas DataFrames from Deal Funnel and Work Order Tracker Excel files."""
    deal_path = settings.DEAL_FUNNEL_EXCEL_PATH
    work_path = settings.WORK_ORDER_EXCEL_PATH

    if not os.path.exists(deal_path):
        raise FileNotFoundError(f"Deal Funnel Excel not found at {deal_path}")
    if not os.path.exists(work_path):
        raise FileNotFoundError(f"Work Order Tracker Excel not found at {work_path}")

    # Load Deals
    df_deals_raw = pd.read_excel(deal_path)

    # Load Work Orders (Row 0 contains actual column names)
    df_work_raw = pd.read_excel(work_path, header=0)
    # Check if row 0 has header string names
    if "Deal name masked" in df_work_raw.iloc[0].values:
        header_row = df_work_raw.iloc[0].values
        df_work_raw = pd.read_excel(work_path, skiprows=1)
        df_work_raw.columns = [str(c).strip() for c in header_row]

    return df_deals_raw, df_work_raw
