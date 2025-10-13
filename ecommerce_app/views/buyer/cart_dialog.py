# ecommerce_app/views/buyer/cart_dialog.py
# Cart dialog view

from PyQt5.QtWidgets import QDialog, QVBoxLayout, QTableWidget, QTableWidgetItem, QPushButton, QLabel, QHeaderView, QSpinBox, QMessageBox
from controllers.buyer_controller import BuyerController

class CartDialog(QDialog):
    def __init__(self, user_id):
        super().__init__()
        self.setWindowTitle("Shopping Cart")
        self.setFixedSize(600, 400)
        self.user_id = user_id
        self.controller = BuyerController(user_id)
        
        layout = QVBoxLayout()
        
        self.cart_table = QTableWidget(0, 5)
        self.cart_table.setHorizontalHeaderLabels(["Product", "Price", "Quantity", "Subtotal", "Actions"])
        self.cart_table.horizontalHeader().setSectionResizeMode(QHeaderView.Stretch)
        layout.addWidget(self.cart_table)
        
        self.total_label = QLabel("Total: $0.00")
        layout.addWidget(self.total_label)
        
        checkout_btn = QPushButton("Checkout")
        checkout_btn.clicked.connect(self.checkout)
        layout.addWidget(checkout_btn)
        
        self.setLayout(layout)
        self.load_cart()
    
    def load_cart(self):
        items = self.controller.get_cart_items()
        total = 0
        self.cart_table.setRowCount(0)
        for item in items:
            row = self.cart_table.rowCount()
            self.cart_table.insertRow(row)
            self.cart_table.setItem(row, 0, QTableWidgetItem(item['name']))
            self.cart_table.setItem(row, 1, QTableWidgetItem(f"${item['price']:.2f}"))
            
            quantity_spin = QSpinBox()
            quantity_spin.setRange(1, item['stock'] + item['quantity'])  # Allow reverting to original stock
            quantity_spin.setValue(item['quantity'])
            quantity_spin.valueChanged.connect(lambda q, pid=item['product_id']: self.update_quantity(pid, q))
            self.cart_table.setCellWidget(row, 2, quantity_spin)
            
            subtotal = item['price'] * item['quantity']
            self.cart_table.setItem(row, 3, QTableWidgetItem(f"${subtotal:.2f}"))
            
            remove_btn = QPushButton("Remove")
            remove_btn.clicked.connect(lambda _, p=item['product_id']: self.remove_item(p))
            self.cart_table.setCellWidget(row, 4, remove_btn)
            
            total += subtotal
        self.total_label.setText(f"Total: ${total:.2f}")
    
    def update_quantity(self, product_id, quantity):
        try:
            cart_id = self.controller.get_cart_id()
            if quantity == 0:
                self.controller.remove_from_cart(product_id)
            else:
                self.controller.update_cart_item(cart_id, product_id, quantity)
            self.load_cart()
        except ValueError as e:
            QMessageBox.warning(self, "Error", str(e))
    
    def remove_item(self, product_id):
        try:
            self.controller.remove_from_cart(product_id)
            self.load_cart()
        except Exception as e:
            QMessageBox.warning(self, "Error", str(e))
    
    def checkout(self):
        if not self.controller.get_cart_items():
            QMessageBox.warning(self, "Error", "Cart is empty")
            return
        reply = QMessageBox.question(self, "Confirm", "Proceed to checkout?", QMessageBox.Yes | QMessageBox.No)
        if reply == QMessageBox.Yes:
            try:
                address = "Dummy Address"  # Replace with QLineEdit in production
                method = "Credit Card"    # Replace with QComboBox in production
                order_id = self.controller.checkout(address, method)
                QMessageBox.information(self, "Success", f"Order placed! Order ID: {order_id}")
                self.accept()
            except ValueError as e:
                QMessageBox.warning(self, "Error", str(e))
