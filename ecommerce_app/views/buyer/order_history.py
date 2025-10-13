# ecommerce_app/views/buyer/order_history.py
# Updated to include estimated_time

from PyQt5.QtWidgets import QWidget, QVBoxLayout, QTableWidget, QTableWidgetItem, QHeaderView, QMessageBox, QPushButton
from controllers.buyer_controller import BuyerController
from models.order import Order

class OrderHistoryView(QWidget):
    def __init__(self, user_id):
        super().__init__()
        self.controller = BuyerController(user_id)
        
        layout = QVBoxLayout()
        
        refresh_btn = QPushButton("Refresh")
        refresh_btn.clicked.connect(self.load_orders)
        layout.addWidget(refresh_btn)
        
        self.order_table = QTableWidget(0, 7)
        self.order_table.setHorizontalHeaderLabels(["Order ID", "Date", "Total", "Status", "Estimated Time", "Items", "Actions"])
        self.order_table.horizontalHeader().setSectionResizeMode(QHeaderView.Stretch)
        layout.addWidget(self.order_table)
        
        self.setLayout(layout)
        self.load_orders()
    
    def load_orders(self):
        orders = self.controller.get_order_history()
        self.order_table.setRowCount(0)
        if not orders:
            QMessageBox.information(self, "Info", "No orders yet")
            return
        for order in orders:
            row = self.order_table.rowCount()
            self.order_table.insertRow(row)
            self.order_table.setItem(row, 0, QTableWidgetItem(str(order['order_id'])))
            self.order_table.setItem(row, 1, QTableWidgetItem(order['order_date']))
            self.order_table.setItem(row, 2, QTableWidgetItem(f"${order['total_amount']:.2f}"))
            self.order_table.setItem(row, 3, QTableWidgetItem(order['status']))
            self.order_table.setItem(row, 4, QTableWidgetItem(order['estimated_time'] or "N/A"))
            items = Order.get_items(order['order_id'])
            item_names = ", ".join([f"{item['quantity']}x {item['name']}" for item in items])
            self.order_table.setItem(row, 5, QTableWidgetItem(item_names))
            if order['status'] == 'pending':
                cancel_btn = QPushButton("Cancel")
                cancel_btn.clicked.connect(lambda _, oid=order['order_id']: self.cancel_order(oid))
                self.order_table.setCellWidget(row, 6, cancel_btn)
    
    def cancel_order(self, order_id):
        reply = QMessageBox.question(self, "Confirm", "Cancel this order?", QMessageBox.Yes | QMessageBox.No)
        if reply == QMessageBox.Yes:
            Order.update_status(order_id, 'cancelled')
            # Refund stock
            items = Order.get_items(order_id)
            for item in items:
                Product.log_inventory(item['product_id'], item['quantity'], 'Order cancelled')
                execute_query('UPDATE Products SET stock = stock + ? WHERE product_id = ?', (item['quantity'], item['product_id']))
            self.load_orders()
            QMessageBox.information(self, "Success", "Order cancelled")
