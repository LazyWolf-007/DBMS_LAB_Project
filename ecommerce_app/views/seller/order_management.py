# ecommerce_app/views/seller/order_management.py (New)
# Seller order management tab

from PyQt5.QtWidgets import QWidget, QVBoxLayout, QTableWidget, QTableWidgetItem, QHeaderView, QPushButton, QLineEdit, QMessageBox, QFormLayout, QHBoxLayout
from controllers.seller_controller import SellerController
from models.order import Order

class OrderManagementView(QWidget):
    def __init__(self, seller_id):
        super().__init__()
        self.controller = SellerController(seller_id)
        
        layout = QVBoxLayout()
        
        refresh_btn = QPushButton("Refresh Orders")
        refresh_btn.clicked.connect(self.load_orders)
        layout.addWidget(refresh_btn)
        
        self.order_table = QTableWidget(0, 7)
        self.order_table.setHorizontalHeaderLabels(["Order ID", "Buyer ID", "Total", "Status", "Date", "Shipping Address", "Actions"])
        self.order_table.horizontalHeader().setSectionResizeMode(QHeaderView.Stretch)
        layout.addWidget(self.order_table)
        
        self.setLayout(layout)
        self.load_orders()
    
    def load_orders(self):
        orders = self.controller.get_orders_for_seller()
        self.order_table.setRowCount(0)
        for order in orders:
            row = self.order_table.rowCount()
            self.order_table.insertRow(row)
            self.order_table.setItem(row, 0, QTableWidgetItem(str(order['order_id'])))
            self.order_table.setItem(row, 1, QTableWidgetItem(str(order['buyer_id'])))
            self.order_table.setItem(row, 2, QTableWidgetItem(f"${order['total_amount']:.2f}"))
            self.order_table.setItem(row, 3, QTableWidgetItem(order['status']))
            self.order_table.setItem(row, 4, QTableWidgetItem(order['order_date']))
            self.order_table.setItem(row, 5, QTableWidgetItem(order['shipping_address']))
            
            if order['status'] == 'pending':
                actions = QWidget()
                action_layout = QHBoxLayout(actions)
                confirm_btn = QPushButton("Confirm")
                confirm_btn.clicked.connect(lambda _, oid=order['order_id']: self.confirm_order(oid))
                action_layout.addWidget(confirm_btn)
                self.order_table.setCellWidget(row, 6, actions)
    
    def confirm_order(self, order_id):
        dialog = QDialog(self)
        dialog.setWindowTitle("Ship Order")
        layout = QFormLayout()
        est_time = QLineEdit()
        est_time.setPlaceholderText("e.g., 3-5 days")
        layout.addRow("Estimated Shipping Time:", est_time)
        ship_btn = QPushButton("Ship")
        ship_btn.clicked.connect(lambda: self.ship_order(order_id, est_time.text()))
        layout.addRow(ship_btn)
        dialog.setLayout(layout)
        dialog.exec_()


    def ship_order(self, order_id, est_time):
        if not est_time:
            QMessageBox.warning(self, "Error", "Enter estimated time")
            return
        Order.update_status(order_id, 'shipped')
        Order.update_estimated_time(order_id, est_time)
        self.load_orders()
        QMessageBox.information(self, "Success", "Order shipped")
