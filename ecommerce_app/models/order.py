# ecommerce_app/models/order.py
# Full updated code with get_items

from models.database import execute_query, connect_db

class Cart:
    @staticmethod
    def get_by_buyer(buyer_id, conn=None):
        sql = 'SELECT cart_id FROM Buyers WHERE buyer_id = ?'
        cart_id = execute_query(sql, (buyer_id,), fetch='one', conn=conn)['cart_id']
        return cart_id

    @staticmethod
    def add_item(cart_id, product_id, quantity=1, conn=None):
        product = execute_query('SELECT stock FROM Products WHERE product_id = ?', (product_id,), fetch='one', conn=conn)
        if product is None:
            raise ValueError("Product not found")
        if product['stock'] < quantity:
            raise ValueError("Insufficient stock")
        existing = execute_query('SELECT quantity FROM Cart_Items WHERE cart_id = ? AND product_id = ?', (cart_id, product_id), fetch='one', conn=conn)
        if existing:
            new_quantity = existing['quantity'] + quantity
            execute_query('UPDATE Cart_Items SET quantity = ? WHERE cart_id = ? AND product_id = ?', (new_quantity, cart_id, product_id), conn=conn)
        else:
            sql = 'INSERT INTO Cart_Items (cart_id, product_id, quantity) VALUES (?, ?, ?)'
            execute_query(sql, (cart_id, product_id, quantity), conn=conn)

    @staticmethod
    def remove_item(cart_id, product_id, conn=None):
        sql = 'DELETE FROM Cart_Items WHERE cart_id = ? AND product_id = ?'
        execute_query(sql, (cart_id, product_id), conn=conn)

    @staticmethod
    def get_items(cart_id, conn=None):
        sql = '''
        SELECT ci.*, p.name, p.price, p.image_path
        FROM Cart_Items ci
        JOIN Products p ON ci.product_id = p.product_id
        WHERE ci.cart_id = ?
        '''
        return [dict(row) for row in execute_query(sql, (cart_id,), fetch='all', conn=conn)]

    @staticmethod
    def clear(cart_id, conn=None):
        sql = 'DELETE FROM Cart_Items WHERE cart_id = ?'
        execute_query(sql, (cart_id,), conn=conn)

class Order:
    @staticmethod
    def create(buyer_id, shipping_address, payment_method):
        conn = connect_db()
        try:
            cursor = conn.cursor()
            cart_id = Cart.get_by_buyer(buyer_id, conn=conn)
            items = Cart.get_items(cart_id, conn=conn)
            if not items:
                raise ValueError("Cart is empty")
            
            total_amount = sum(item['price'] * item['quantity'] for item in items)
            
            sql_order = '''
            INSERT INTO Orders (buyer_id, total_amount, shipping_address, estimated_time)
            VALUES (?, ?, ?, ?)
            '''
            cursor.execute(sql_order, (buyer_id, total_amount, shipping_address, None))
            order_id = cursor.lastrowid
            
            for item in items:
                sql_item = '''
                INSERT INTO Order_Items (order_id, product_id, quantity, price_at_purchase)
                VALUES (?, ?, ?, ?)
                '''
                cursor.execute(sql_item, (order_id, item['product_id'], item['quantity'], item['price']))
            
            sql_payment = '''
            INSERT INTO Payments (order_id, amount, method)
            VALUES (?, ?, ?)
            '''
            cursor.execute(sql_payment, (order_id, total_amount, payment_method))
            
            Cart.clear(cart_id, conn=conn)
            conn.commit()
        except Exception as e:
            conn.rollback()
            raise e
        finally:
            conn.close()
        
        return order_id

    @staticmethod
    def get_by_id(order_id):
        sql = 'SELECT * FROM Orders WHERE order_id = ?'
        order = execute_query(sql, (order_id,), fetch='one')
        return dict(order) if order else None

    @staticmethod
    def get_items(order_id):
        sql = '''
        SELECT oi.*, p.name, p.image_path
        FROM Order_Items oi
        JOIN Products p ON oi.product_id = p.product_id
        WHERE oi.order_id = ?
        '''
        return [dict(row) for row in execute_query(sql, (order_id,), fetch='all')]

    @staticmethod
    def get_history(buyer_id):
        sql = 'SELECT * FROM Orders WHERE buyer_id = ? ORDER BY order_date DESC'
        return [dict(row) for row in execute_query(sql, (buyer_id,), fetch='all')]

    @staticmethod
    def update_status(order_id, status):
        sql = 'UPDATE Orders SET status = ? WHERE order_id = ?'
        execute_query(sql, (status, order_id))

    @staticmethod
    def update_estimated_time(order_id, estimated_time):
        sql = 'UPDATE Orders SET estimated_time = ? WHERE order_id = ?'
        execute_query(sql, (estimated_time, order_id))

    # For seller: get orders involving seller's products
    @staticmethod
    def get_for_seller(seller_id):
        sql = '''
        SELECT DISTINCT o.* FROM Orders o
        JOIN Order_Items oi ON o.order_id = oi.order_id
        JOIN Products p ON oi.product_id = p.product_id
        WHERE p.seller_id = ?
        ORDER BY o.order_date DESC
        '''
        return [dict(row) for row in execute_query(sql, (seller_id,), fetch='all')]

class Payment:
    @staticmethod
    def process(payment_id, transaction_id, status='paid'):
        sql = 'UPDATE Payments SET transaction_id = ?, status = ? WHERE payment_id = ?'
        execute_query(sql, (transaction_id, status, payment_id))
        payment = execute_query('SELECT order_id FROM Payments WHERE payment_id = ?', (payment_id,), fetch='one')
        Order.update_status(payment['order_id'], 'shipped')
