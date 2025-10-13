# ecommerce_app/models/database.py
# Database connection and initialization

import sqlite3
import os
from config import DB_PATH

def connect_db():
    """Connect to the SQLite database."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row  # For dictionary-like rows
    return conn

def create_tables():
    """Create all database tables if they don't exist."""
    conn = connect_db()
    cursor = conn.cursor()
    
    # Users table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS Users (
        user_id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        role TEXT NOT NULL CHECK(role IN ('buyer', 'seller', 'admin')),
        created_at TEXT DEFAULT (CURRENT_TIMESTAMP)
    )
    ''')
    
    # Buyers table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS Buyers (
        buyer_id INTEGER PRIMARY KEY,
        address TEXT,
        phone TEXT,
        cart_id INTEGER,
        FOREIGN KEY (buyer_id) REFERENCES Users(user_id) ON DELETE CASCADE
    )
    ''')
    
    # Sellers table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS Sellers (
        seller_id INTEGER PRIMARY KEY,
        store_name TEXT,
        bank_details TEXT,
        FOREIGN KEY (seller_id) REFERENCES Users(user_id) ON DELETE CASCADE
    )
    ''')
    
    # Categories table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS Categories (
        category_id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT UNIQUE NOT NULL,
        parent_id INTEGER,
        FOREIGN KEY (parent_id) REFERENCES Categories(category_id)
    )
    ''')
    
    # Products table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS Products (
        product_id INTEGER PRIMARY KEY AUTOINCREMENT,
        seller_id INTEGER NOT NULL,
        name TEXT NOT NULL,
        description TEXT,
        price REAL NOT NULL,
        stock INTEGER NOT NULL DEFAULT 0,
        category TEXT,
        image_path TEXT,
        created_at TEXT DEFAULT (CURRENT_TIMESTAMP),
        FOREIGN KEY (seller_id) REFERENCES Sellers(seller_id) ON DELETE CASCADE
    )
    ''')
    
    # Carts table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS Carts (
        cart_id INTEGER PRIMARY KEY AUTOINCREMENT,
        buyer_id INTEGER NOT NULL,
        created_at TEXT DEFAULT (CURRENT_TIMESTAMP),
        FOREIGN KEY (buyer_id) REFERENCES Buyers(buyer_id) ON DELETE CASCADE
    )
    ''')
    
    # Cart_Items table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS Cart_Items (
        cart_item_id INTEGER PRIMARY KEY AUTOINCREMENT,
        cart_id INTEGER NOT NULL,
        product_id INTEGER NOT NULL,
        quantity INTEGER NOT NULL DEFAULT 1,
        FOREIGN KEY (cart_id) REFERENCES Carts(cart_id) ON DELETE CASCADE,
        FOREIGN KEY (product_id) REFERENCES Products(product_id) ON DELETE CASCADE
    )
    ''')
    
    # Orders table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS Orders (
        order_id INTEGER PRIMARY KEY AUTOINCREMENT,
        buyer_id INTEGER NOT NULL,
        total_amount REAL NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending',
        order_date TEXT DEFAULT (CURRENT_TIMESTAMP),
        shipping_address TEXT,
        FOREIGN KEY (buyer_id) REFERENCES Buyers(buyer_id) ON DELETE CASCADE
    )
    ''')
    
    # Migrate: Add estimated_time column if not exists
    try:
        cursor.execute('ALTER TABLE Orders ADD COLUMN estimated_time TEXT')
    except sqlite3.OperationalError:
        pass  # Column already exists, ignore
    
    # Order_Items table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS Order_Items (
        order_item_id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_id INTEGER NOT NULL,
        product_id INTEGER NOT NULL,
        quantity INTEGER NOT NULL,
        price_at_purchase REAL NOT NULL,
        FOREIGN KEY (order_id) REFERENCES Orders(order_id) ON DELETE CASCADE,
        FOREIGN KEY (product_id) REFERENCES Products(product_id) ON DELETE CASCADE
    )
    ''')
    
    # Reviews table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS Reviews (
        review_id INTEGER PRIMARY KEY AUTOINCREMENT,
        product_id INTEGER NOT NULL,
        buyer_id INTEGER NOT NULL,
        rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
        comment TEXT,
        review_date TEXT DEFAULT (CURRENT_TIMESTAMP),
        FOREIGN KEY (product_id) REFERENCES Products(product_id) ON DELETE CASCADE,
        FOREIGN KEY (buyer_id) REFERENCES Buyers(buyer_id) ON DELETE CASCADE
    )
    ''')
    
    # Payments table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS Payments (
        payment_id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_id INTEGER NOT NULL,
        amount REAL NOT NULL,
        method TEXT,
        status TEXT DEFAULT 'pending',
        transaction_id TEXT,
        FOREIGN KEY (order_id) REFERENCES Orders(order_id) ON DELETE CASCADE
    )
    ''')
    
    # Inventory_Logs table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS Inventory_Logs (
        log_id INTEGER PRIMARY KEY AUTOINCREMENT,
        product_id INTEGER NOT NULL,
        change_amount INTEGER NOT NULL,
        reason TEXT,
        timestamp TEXT DEFAULT (CURRENT_TIMESTAMP),
        FOREIGN KEY (product_id) REFERENCES Products(product_id) ON DELETE CASCADE
    )
    ''')
    
    # Indexes
    cursor.execute('CREATE INDEX IF NOT EXISTS idx_users_username ON Users(username)')
    cursor.execute('CREATE INDEX IF NOT EXISTS idx_users_email ON Users(email)')
    cursor.execute('CREATE INDEX IF NOT EXISTS idx_products_name ON Products(name)')
    cursor.execute('CREATE INDEX IF NOT EXISTS idx_products_category ON Products(category)')
    cursor.execute('CREATE INDEX IF NOT EXISTS idx_products_price ON Products(price)')
    
    # Trigger for inventory update on order item insert
    cursor.execute('''
    CREATE TRIGGER IF NOT EXISTS update_stock_after_order
    AFTER INSERT ON Order_Items
    FOR EACH ROW
    BEGIN
        UPDATE Products SET stock = stock - NEW.quantity WHERE product_id = NEW.product_id;
        INSERT INTO Inventory_Logs (product_id, change_amount, reason)
        VALUES (NEW.product_id, -NEW.quantity, 'Order placed');
    END;
    ''')
    
    # View for product average ratings
    cursor.execute('''
    CREATE VIEW IF NOT EXISTS Product_Ratings AS
    SELECT product_id, AVG(rating) AS avg_rating, COUNT(*) AS review_count
    FROM Reviews
    GROUP BY product_id
    ''')
    
    conn.commit()
    conn.close()

def execute_query(sql, params=None, fetch=False, return_id=False, conn=None):
    """Execute a SQL query with optional params."""
    close_conn = False
    if conn is None:
        conn = connect_db()
        close_conn = True
    cursor = conn.cursor()
    if params:
        cursor.execute(sql, params)
    else:
        cursor.execute(sql)
    if fetch:
        result = cursor.fetchall() if fetch == 'all' else cursor.fetchone()
        if close_conn:
            conn.close()
        return result
    conn.commit()
    if return_id:
        last_id = cursor.lastrowid
        if close_conn:
            conn.close()
        return last_id
    if close_conn:
        conn.close()
    return None

if __name__ == '__main__':
    create_tables()  # Run this to initialize DB
