import sqlite3
import pandas as pd
import json
import os

DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'data', 'database.sqlite')

def get_db_connection():
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn

def get_product_by_id(product_id: int):
    conn = get_db_connection()
    product = conn.execute('SELECT * FROM products WHERE id = ?', (product_id,)).fetchone()
    conn.close()
    if product:
        p_dict = dict(product)
        p_dict['features'] = json.loads(p_dict['features'])
        return p_dict
    return None

def get_all_products(limit: int = 50):
    conn = get_db_connection()
    products = conn.execute('SELECT * FROM products LIMIT ?', (limit,)).fetchall()
    conn.close()
    
    result = []
    for p in products:
        p_dict = dict(p)
        p_dict['features'] = json.loads(p_dict['features'])
        result.append(p_dict)
    return result

def get_products_by_ids(product_ids: list):
    if not product_ids:
        return []
    
    conn = get_db_connection()
    placeholders = ','.join('?' * len(product_ids))
    query = f'SELECT * FROM products WHERE id IN ({placeholders})'
    products = conn.execute(query, tuple(product_ids)).fetchall()
    conn.close()
    
    # We want to maintain order according to product_ids
    result_dict = {}
    for p in products:
        p_dict = dict(p)
        p_dict['features'] = json.loads(p_dict['features'])
        result_dict[p_dict['id']] = p_dict
    
    # Return in requested order
    return [result_dict[pid] for pid in product_ids if pid in result_dict]

def log_interaction(session_id: str, product_id: int, event_type: str):
    conn = get_db_connection()
    conn.execute('''
        INSERT INTO interactions (session_id, product_id, event_type)
        VALUES (?, ?, ?)
    ''', (session_id, product_id, event_type))
    conn.commit()
    conn.close()

def get_session_history(session_id: str, limit: int = 10):
    conn = get_db_connection()
    history = conn.execute('''
        SELECT product_id, event_type, timestamp 
        FROM interactions 
        WHERE session_id = ? 
        ORDER BY timestamp DESC 
        LIMIT ?
    ''', (session_id, limit)).fetchall()
    conn.close()
    return [dict(row) for row in history]
