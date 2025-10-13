# ecommerce_app/models/product.py
# Updated search with category fix and sort

from models.database import execute_query


# ecommerce_app/models/product.py
# Product and Category models

from models.database import execute_query

class Category:
    @staticmethod
    def add(name, parent_id=None):
        sql = 'INSERT INTO Categories (name, parent_id) VALUES (?, ?)'
        execute_query(sql, (name, parent_id))

    @staticmethod
    def get_all():
        sql = 'SELECT * FROM Categories'
        return [dict(row) for row in execute_query(sql, fetch='all')]


class Product:
    @staticmethod
    def add(seller_id, name, description, price, stock, category, image_path=None):
        sql = '''
        INSERT INTO Products (seller_id, name, description, price, stock, category, image_path)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        '''
        product_id = execute_query(sql, (seller_id, name, description, price, stock, category, image_path), return_id=True)
        # Log initial stock
        Product.log_inventory(product_id, stock, 'Initial stock')
        return product_id

    @staticmethod
    def update(product_id, name=None, description=None, price=None, stock=None, category=None, image_path=None):
        fields = []
        params = []
        if name is not None:
            fields.append('name = ?')
            params.append(name)
        if description is not None:
            fields.append('description = ?')
            params.append(description)
        if price is not None:
            fields.append('price = ?')
            params.append(price)
        if stock is not None:
            fields.append('stock = ?')
            params.append(stock)
            # Log stock change
            current_stock = Product.get_by_id(product_id)['stock']
            change = stock - current_stock
            Product.log_inventory(product_id, change, 'Stock update')
        if category is not None:
            fields.append('category = ?')
            params.append(category)
        if image_path is not None:
            fields.append('image_path = ?')
            params.append(image_path)
        if fields:
            sql = f'UPDATE Products SET {", ".join(fields)} WHERE product_id = ?'
            params.append(product_id)
            execute_query(sql, tuple(params))

    @staticmethod
    def delete(product_id):
        sql = 'DELETE FROM Products WHERE product_id = ?'
        execute_query(sql, (product_id,))

    @staticmethod
    def get_by_id(product_id):
        sql = 'SELECT * FROM Products WHERE product_id = ?'
        product = execute_query(sql, (product_id,), fetch='one')
        return dict(product) if product else None

    @staticmethod
    def search(query, category=None, min_price=None, max_price=None, limit=20, offset=0, sort=None):
        sql = 'SELECT * FROM Products WHERE 1=1'
        params = []
        if query:
            sql += ' AND (name LIKE ? OR description LIKE ?)'
            params.extend([f'%{query}%', f'%{query}%'])
        if category:
            sql += ' AND category = ?'
            params.append(category)
        if min_price:
            sql += ' AND price >= ?'
            params.append(min_price)
        if max_price:
            sql += ' AND price <= ?'
            params.append(max_price)
        if sort:
            sql += f' ORDER BY {sort}'
        sql += ' LIMIT ? OFFSET ?'
        params.extend([limit, offset])
        return [dict(row) for row in execute_query(sql, tuple(params), fetch='all')]

    @staticmethod
    def get_seller_products(seller_id):
        sql = 'SELECT * FROM Products WHERE seller_id = ?'
        return [dict(row) for row in execute_query(sql, (seller_id,), fetch='all')]

    @staticmethod
    def log_inventory(product_id, change_amount, reason):
        sql = 'INSERT INTO Inventory_Logs (product_id, change_amount, reason) VALUES (?, ?, ?)'
        execute_query(sql, (product_id, change_amount, reason))

    @staticmethod
    def get_inventory_logs(product_id):
        sql = 'SELECT * FROM Inventory_Logs WHERE product_id = ? ORDER BY timestamp DESC'
        return [dict(row) for row in execute_query(sql, (product_id,), fetch='all')]

    @staticmethod
    def get_average_rating(product_id):
        sql = 'SELECT avg_rating FROM Product_Ratings WHERE product_id = ?'
        result = execute_query(sql, (product_id,), fetch='one')
        return result['avg_rating'] if result else 0

