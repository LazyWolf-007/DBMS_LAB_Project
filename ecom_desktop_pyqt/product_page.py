from PyQt5.QtWidgets import (
    QWidget, QVBoxLayout, QLabel, QTableWidget, QTableWidgetItem,
    QPushButton, QHBoxLayout, QHeaderView
)
from PyQt5.QtCore import Qt
from app.database import SessionLocal
from app.crud import get_products_by_seller

class ProductPage(QWidget):
    def __init__(self, seller_id):
        super().__init__()
        self.seller_id = seller_id
        self.db = SessionLocal()
        self.init_ui()
        self.load_products()

    def init_ui(self):
        layout = QVBoxLayout(self)
        layout.setContentsMargins(20, 20, 20, 20)
        
        header_layout = QHBoxLayout()
        title = QLabel("Manage Products")
        title.setStyleSheet("font-size: 24px; font-weight: bold;")
        
        add_product_button = QPushButton("+ Add New Product")
        add_product_button.setFixedWidth(150)
        add_product_button.setStyleSheet("""
            QPushButton { background-color: #007bff; color: white; border-radius: 5px; padding: 10px; font-weight: bold; }
            QPushButton:hover { background-color: #0056b3; }
        """)

        header_layout.addWidget(title)
        header_layout.addStretch()
        header_layout.addWidget(add_product_button)
        
        self.product_table = QTableWidget()
        self.product_table.setColumnCount(5)
        self.product_table.setHorizontalHeaderLabels(["Name", "Brand", "Category", "SKU (Count)", "Actions"])
        self.product_table.horizontalHeader().setSectionResizeMode(QHeaderView.Stretch)
        self.product_table.setEditTriggers(QTableWidget.NoEditTriggers)

        layout.addLayout(header_layout)
        layout.addWidget(self.product_table)

    def load_products(self):
        self.product_table.setRowCount(0)
        products = get_products_by_seller(self.db, self.seller_id)
        
        for row_num, product in enumerate(products):
            self.product_table.insertRow(row_num)
            
            variant_count = len(product.variants)
            sku_display = f"{variant_count} variant(s)"
            if variant_count == 1:
                sku_display = product.variants[0].sku

            self.product_table.setItem(row_num, 0, QTableWidgetItem(product.name))
            self.product_table.setItem(row_num, 1, QTableWidgetItem(product.brand))
            self.product_table.setItem(row_num, 2, QTableWidgetItem(product.category.name if product.category else "N/A"))
            self.product_table.setItem(row_num, 3, QTableWidgetItem(sku_display))
            
            edit_button = QPushButton("Edit")
            self.product_table.setCellWidget(row_num, 4, edit_button)

    def closeEvent(self, event):
        self.db.close()
        event.accept()

