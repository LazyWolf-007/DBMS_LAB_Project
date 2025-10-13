# ecommerce_app/controllers/seller_controller.py
# Updated with get_orders_for_seller

from models.product import Product
from models.database import execute_query
from models.order import Order

class SellerController:
    def __init__(self, seller_id):
        self.seller_id = seller_id
    
    def add_product(self, name, description, price, stock, category, image_path):
        Product.add(self.seller_id, name, description, price, stock, category, image_path)
    
    def update_product(self, product_id, name, description, price, stock, category, image_path):
        Product.update(product_id, name, description, price, stock, category, image_path)
    
    def delete_product(self, product_id):
        Product.delete(product_id)
    
    def get_products(self):
        return Product.get_seller_products(self.seller_id)
    
    def get_inventory_logs(self, product_id):
        return Product.get_inventory_logs(product_id)
    
    def get_average_rating(self, product_id):
        return Product.get_average_rating(product_id)
    
    def get_sales_analytics(self):
        sql = '''
        SELECT SUM(oi.quantity * oi.price_at_purchase) AS total_revenue
        FROM Order_Items oi
        JOIN Products p ON oi.product_id = p.product_id
        WHERE p.seller_id = ?
        '''
        result = execute_query(sql, (self.seller_id,), fetch='one')
        return result['total_revenue'] or 0
    
    def get_orders_for_seller(self):
        return Order.get_for_seller(self.seller_id)
