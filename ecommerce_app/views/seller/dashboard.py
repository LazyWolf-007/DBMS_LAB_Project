# ecommerce_app/views/seller/dashboard.py
# Updated for better UX, refresh after add

from PyQt5.QtWidgets import QWidget, QVBoxLayout, QPushButton, QTableWidget, QTableWidgetItem, QHeaderView, QHBoxLayout, QMessageBox
from controllers.seller_controller import SellerController
from views.seller.add_product import AddProductDialog

class SellerDashboard(QWidget):
    def __init__(self, user):
        super().__init__()
        self.user = user
        self.controller = SellerController(user['user_id'])
        
        layout = QVBoxLayout()
        
        add_btn = QPushButton("Add New Product")
        add_btn.clicked.connect(self.add_product)
        layout.addWidget(add_btn)
        
        self.product_table = QTableWidget(0, 7)
        self.product_table.setHorizontalHeaderLabels(["Name", "Price", "Stock", "Category", "Avg Rating", "Actions", "Logs"])
        self.product_table.horizontalHeader().setSectionResizeMode(QHeaderView.Stretch)
        layout.addWidget(self.product_table)
        
        self.setLayout(layout)
        self.load_products()
    
    def load_products(self):
        products = self.controller.get_products()
        self.product_table.setRowCount(0)
        if not products:
            QMessageBox.information(self, "Info", "No products listed")
            return
        for product in products:
            row = self.product_table.rowCount()
            self.product_table.insertRow(row)
            self.product_table.setItem(row, 0, QTableWidgetItem(product['name']))
            self.product_table.setItem(row, 1, QTableWidgetItem(f"${product['price']:.2f}"))
            self.product_table.setItem(row, 2, QTableWidgetItem(str(product['stock'])))
            self.product_table.setItem(row, 3, QTableWidgetItem(product['category'] or "N/A"))
            self.product_table.setItem(row, 4, QTableWidgetItem(f"{self.controller.get_average_rating(product['product_id']):.1f}"))
            
            actions = QWidget()
            action_layout = QHBoxLayout(actions)
            edit_btn = QPushButton("Edit")
            edit_btn.clicked.connect(lambda _, p=product: self.edit_product(p))
            delete_btn = QPushButton("Delete")
            delete_btn.clicked.connect(lambda _, pid=product['product_id']: self.delete_product(pid))
            action_layout.addWidget(edit_btn)
            action_layout.addWidget(delete_btn)
            self.product_table.setCellWidget(row, 5, actions)
            
            log_btn = QPushButton("View Logs")
            log_btn.clicked.connect(lambda _, pid=product['product_id']: self.view_logs(pid))
            self.product_table.setCellWidget(row, 6, log_btn)
    
    def add_product(self):
        dialog = AddProductDialog(self.controller)
        if dialog.exec_():
            self.load_products()
            QMessageBox.information(self, "Success", "Product added")
    
    def edit_product(self, product):
        dialog = AddProductDialog(self.controller, product)
        if dialog.exec_():
            self.load_products()
    
    def delete_product(self, product_id):
        reply = QMessageBox.question(self, "Confirm", "Delete this product?", QMessageBox.Yes | QMessageBox.No)
        if reply == QMessageBox.Yes:
            try:
                self.controller.delete_product(product_id)
                self.load_products()
            except Exception as e:
                QMessageBox.warning(self, "Error", str(e))
    
    def view_logs(self, product_id):
        logs = self.controller.get_inventory_logs(product_id)
        if not logs:
            QMessageBox.information(self, "Info", "No inventory logs")
            return
        log_text = "\n".join([f"{log['timestamp']}: {log['change_amount']} ({log['reason']})" for log in logs])
        QMessageBox.information(self, "Inventory Logs", log_text)
