# ecommerce_app/views/seller/analytics.py
# Seller analytics view

from PyQt5.QtWidgets import QWidget, QVBoxLayout, QLabel
from controllers.seller_controller import SellerController

class AnalyticsView(QWidget):
    def __init__(self, user_id):
        super().__init__()
        self.controller = SellerController(user_id)
        
        layout = QVBoxLayout()
        
        revenue = self.controller.get_sales_analytics()
        layout.addWidget(QLabel(f"Total Revenue: ${revenue:.2f}"))
        
        # Placeholder for more analytics (e.g., charts)
        
        self.setLayout(layout)
