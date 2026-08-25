from typing import Dict, Any, List
import pandas as pd

def map_monday_deals_items(board_data: Dict[str, Any]) -> pd.DataFrame:
    columns = board_data.get('columns', [])
    col_map = {c['id']: c['title'] for c in columns}
    
    items = board_data.get('items_page', {}).get('items', [])
    rows = []
    for item in items:
        row = {'Deal Name': item.get('name', '')}
        for cv in item.get('column_values', []):
            cid = cv.get('id')
            title = col_map.get(cid, cid)
            row[title] = cv.get('text', '')
        rows.append(row)
    return pd.DataFrame(rows)

def map_monday_work_orders_items(board_data: Dict[str, Any]) -> pd.DataFrame:
    columns = board_data.get('columns', [])
    col_map = {c['id']: c['title'] for c in columns}

    items = board_data.get('items_page', {}).get('items', [])
    rows = []
    for item in items:
        row = {'Deal name masked': item.get('name', '')}
        for cv in item.get('column_values', []):
            cid = cv.get('id')
            title = col_map.get(cid, cid)
            row[title] = cv.get('text', '')
        rows.append(row)
    return pd.DataFrame(rows)
