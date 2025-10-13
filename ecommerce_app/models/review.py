# ecommerce_app/models/review.py
# Review model

from models.database import execute_query

class Review:
    @staticmethod
    def add(product_id, buyer_id, rating, comment):
        sql = '''
        INSERT INTO Reviews (product_id, buyer_id, rating, comment)
        VALUES (?, ?, ?, ?)
        '''
        execute_query(sql, (product_id, buyer_id, rating, comment))

    @staticmethod
    def get_by_product(product_id):
        sql = '''
        SELECT r.*, u.username
        FROM Reviews r
        JOIN Users u ON r.buyer_id = u.user_id
        WHERE r.product_id = ?
        ORDER BY r.review_date DESC
        '''
        return [dict(row) for row in execute_query(sql, (product_id,), fetch='all')]
