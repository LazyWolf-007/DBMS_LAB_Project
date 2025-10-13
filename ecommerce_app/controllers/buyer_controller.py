# ecommerce_app/controllers/buyer_controller.py
# Updated search and sorting

from models.product import Product
from models.order import Cart, Order, Payment
from models.review import Review
from models.user import Buyer
from models.product import Category
from config import PREDEFINED_CATEGORIES
from models.database import execute_query

class BuyerController:
    def __init__(self, buyer_id):
        self.buyer_id = buyer_id
    
    def get_categories(self):
        return [cat['name'] for cat in Category.get_all()] or PREDEFINED_CATEGORIES
    
    def get_all_products(self, sort=None):
        return Product.search('', sort=sort)
    
    def search_products(self, query, category=None, sort=None):
        return Product.search(query, category=category, sort=sort)
    
    def get_cart_id(self):
        return Cart.get_by_buyer(self.buyer_id)
    
    def add_to_cart(self, product_id, quantity=1):
        cart_id = self.get_cart_id()
        Cart.add_item(cart_id, product_id, quantity)
    
    def update_cart_item(self, cart_id, product_id, quantity):
        # Simple update: Remove and re-add with new quantity
        Cart.remove_item(cart_id, product_id)
        if quantity > 0:
            Cart.add_item(cart_id, product_id, quantity)
    
    def remove_from_cart(self, product_id):
        cart_id = self.get_cart_id()
        Cart.remove_item(cart_id, product_id)
    
    def get_cart_items(self):
        cart_id = self.get_cart_id()
        items = Cart.get_items(cart_id)
        for item in items:
            product = Product.get_by_id(item['product_id'])
            item['stock'] = product['stock'] if product else 0
        return items
    
    def checkout(self, shipping_address, payment_method):
        order_id = Order.create(self.buyer_id, shipping_address, payment_method)
        payment_id = execute_query('SELECT payment_id FROM Payments WHERE order_id = ?', (order_id,), fetch='one')['payment_id']
        Payment.process(payment_id, 'dummy_txn_id')
        return order_id
    
    def get_order_history(self):
        return Order.get_history(self.buyer_id)
    
    def add_review(self, product_id, rating, comment):
        # Optional: Check if buyer purchased the product (for realism)
        sql = '''
        SELECT 1 FROM Order_Items oi
        JOIN Orders o ON oi.order_id = o.order_id
        WHERE oi.product_id = ? AND o.buyer_id = ? AND o.status = 'delivered'
        '''
        purchased = execute_query(sql, (product_id, self.buyer_id), fetch='one')
        if not purchased:
            raise ValueError("You can only review purchased products")
        Review.add(product_id, self.buyer_id, rating, comment)
    
    def update_profile(self, address, phone):
        Buyer.update_details(self.buyer_id, address, phone)

