# ecommerce_app/views/buyer/review_dialog.py
# Review submission dialog

from PyQt5.QtWidgets import QDialog, QVBoxLayout, QFormLayout, QSpinBox, QTextEdit, QPushButton, QMessageBox
from models.product import Product

class ReviewDialog(QDialog):
    def __init__(self, controller, product_id):
        super().__init__()
        self.setWindowTitle("Submit Review")
        self.setFixedSize(400, 300)
        self.controller = controller
        self.product_id = product_id
        
        layout = QVBoxLayout()
        form_layout = QFormLayout()
        
        product = Product.get_by_id(product_id)
        if product:
            layout.addWidget(QLabel(f"Review for: {product['name']}"))
        
        self.rating_input = QSpinBox()
        self.rating_input.setRange(1, 5)
        self.rating_input.setValue(5)
        self.comment_input = QTextEdit()
        
        form_layout.addRow("Rating (1-5):", self.rating_input)
        form_layout.addRow("Comment:", self.comment_input)
        
        submit_btn = QPushButton("Submit Review")
        submit_btn.clicked.connect(self.submit)
        
        layout.addLayout(form_layout)
        layout.addWidget(submit_btn)
        self.setLayout(layout)
    
    def submit(self):
        rating = self.rating_input.value()
        comment = self.comment_input.toPlainText().strip()
        try:
            self.controller.add_review(self.product_id, rating, comment)
            QMessageBox.information(self, "Success", "Review submitted")
            self.accept()
        except Exception as e:
            QMessageBox.warning(self, "Error", f"Failed to submit review: {str(e)}")
