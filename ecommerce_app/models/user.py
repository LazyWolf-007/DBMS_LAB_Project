# ecommerce_app/models/user.py
# User, Buyer, Seller models

import hashlib
from models.database import execute_query

def hash_password(password):
    """Hash password using SHA-256."""
    return hashlib.sha256(password.encode()).hexdigest()

class User:
    @staticmethod
    def register(username, password, email, role, additional_data=None):
        """Register a new user."""
        password_hash = hash_password(password)
        sql = '''
        INSERT INTO Users (username, password_hash, email, role)
        VALUES (?, ?, ?, ?)
        '''
        user_id = execute_query(sql, (username, password_hash, email, role), return_id=True)
        
        if role == 'buyer':
            address = additional_data.get('address', '')
            phone = additional_data.get('phone', '')
            sql_buyer = '''
            INSERT INTO Buyers (buyer_id, address, phone)
            VALUES (?, ?, ?)
            '''
            execute_query(sql_buyer, (user_id, address, phone))
            # Create a cart for the buyer
            sql_cart = 'INSERT INTO Carts (buyer_id) VALUES (?)'
            cart_id = execute_query(sql_cart, (user_id,), return_id=True)
            execute_query('UPDATE Buyers SET cart_id = ? WHERE buyer_id = ?', (cart_id, user_id))
        
        elif role == 'seller':
            store_name = additional_data.get('store_name', '')
            bank_details = additional_data.get('bank_details', '')
            sql_seller = '''
            INSERT INTO Sellers (seller_id, store_name, bank_details)
            VALUES (?, ?, ?)
            '''
            execute_query(sql_seller, (user_id, store_name, bank_details))
        
        return user_id

    @staticmethod
    def login(username, password):
        """Login user and return user data if valid."""
        password_hash = hash_password(password)
        sql = 'SELECT * FROM Users WHERE username = ? AND password_hash = ?'
        user = execute_query(sql, (username, password_hash), fetch='one')
        if user:
            return dict(user)
        return None

    @staticmethod
    def get_by_id(user_id):
        """Get user by ID."""
        sql = 'SELECT * FROM Users WHERE user_id = ?'
        user = execute_query(sql, (user_id,), fetch='one')
        return dict(user) if user else None

class Buyer:
    @staticmethod
    def get_details(buyer_id):
        sql = 'SELECT * FROM Buyers WHERE buyer_id = ?'
        details = execute_query(sql, (buyer_id,), fetch='one')
        return dict(details) if details else None

    @staticmethod
    def update_details(buyer_id, address=None, phone=None):
        fields = []
        params = []
        if address is not None:
            fields.append('address = ?')
            params.append(address)
        if phone is not None:
            fields.append('phone = ?')
            params.append(phone)
        if fields:
            sql = f'UPDATE Buyers SET {", ".join(fields)} WHERE buyer_id = ?'
            params.append(buyer_id)
            execute_query(sql, tuple(params))

class Seller:
    @staticmethod
    def get_details(seller_id):
        sql = 'SELECT * FROM Sellers WHERE seller_id = ?'
        details = execute_query(sql, (seller_id,), fetch='one')
        return dict(details) if details else None

    @staticmethod
    def update_details(seller_id, store_name=None, bank_details=None):
        fields = []
        params = []
        if store_name is not None:
            fields.append('store_name = ?')
            params.append(store_name)
        if bank_details is not None:
            fields.append('bank_details = ?')
            params.append(bank_details)
        if fields:
            sql = f'UPDATE Sellers SET {", ".join(fields)} WHERE seller_id = ?'
            params.append(seller_id)
            execute_query(sql, tuple(params))
