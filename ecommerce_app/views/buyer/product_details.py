# ecommerce_app/views/buyer/product_details.py
# Product details dialog

from PyQt5.QtWidgets import QDialog, QVBoxLayout, QLabel, QTextEdit, QPushButton, QTableWidget, QTableWidgetItem, QHeaderView, QMessageBox, QHBoxLayout
from models.product import Product
from models.review import Review
from views.buyer.review_dialog import ReviewDialog

class ProductDetailsDialog(QDialog):
    def __init__(self, product_id, controller):
        super().__init__()
        self.setWindowTitle("Product Details")
        self.setFixedSize(500, 500)
        self.product_id = product_id
        self.controller = controller
        
        layout = QVBoxLayout()
        
        product = Product.get_by_id(product_id)
        if not product:
            QMessageBox.warning(self, "Error", "Product not found")
            self.reject()
            return
        
        layout.addWidget(QLabel(f"<h2>{product['name']}</h2>"))
        layout.addWidget(QLabel(f"Price: ${product['price']:.2f}"))
        layout.addWidget(QLabel(f"Stock: {product['stock']}"))
        layout.addWidget(QLabel(f"Category: {product['category'] or 'N/A'}"))
        
        avg_rating = Product.get_average_rating(product_id)
        layout.addWidget(QLabel(f"Average Rating: {avg_rating:.1f}/5"))
        
        desc = QTextEdit(product['description'] or "No description")
        desc.setReadOnly(True)
        layout.addWidget(QLabel("Description:"))
        layout.addWidget(desc)
        
        layout.addWidget(QLabel("Reviews:"))
        self.review_table = QTableWidget(0, 3)
        self.review_table.setHorizontalHeaderLabels(["User", "Rating", "Comment"])
        self.review_table.horizontalHeader().setSectionResizeMode(QHeaderView.Stretch)
        layout.addWidget(self.review_table)
        
        reviews = Review.get_by_product(product_id)
        for review in reviews:
            row = self.review_table.rowCount()
            self.review_table.insertRow(row)
            self.review_table.setItem(row, 0, QTableWidgetItem(review['username']))
            self.review_table.setItem(row, 1, QTableWidgetItem(str(review['rating'])))
            self.review_table.setItem(row, 2, QTableWidgetItem(review['comment'] or "N/A"))
        
        actions = QHBoxLayout()
        add_btn = QPushButton("Add to Cart")
        add_btn.clicked.connect(self.add_to_cart)
        review_btn = QPushButton("Write Review")
        review_btn.clicked.connect(self.write_review)
        actions.addWidget(add_btn)
        actions.addWidget(review_btn)
        layout.addLayout(actions)
        
        self.setLayout(layout)
    
    def add_to_cart(self):
        try:
            self.controller.add_to_cart(self.product_id)
            QMessageBox.information(self, "Success", "Added to cart")
            self.accept()
        except ValueError as e:
            QMessageBox.warning(self, "Error", str(e))
    
    def write_review(self):
        dialog = ReviewDialog(self.controller, self.product_id)
        if dialog.exec_():
            self.review_table.setRowCount(0)
            reviews = Review.get_by_product(self.product_id)
            for review in reviews:
                row = self.review_table.rowCount()
                self.review_table.insertRow(row)
                self.review_table.setItem(row, 0, QTableWidgetItem(review['username']))
                self.review_table.setItem(row, 1, QTableWidgetItem(str(review['rating'])))
                self.review_table.setItem(row, 2, QTableWidgetItem(review['comment'] or "N/A"))
