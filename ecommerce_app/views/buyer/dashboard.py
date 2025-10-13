# ecommerce_app/views/buyer/dashboard.py
# Updated category search, added sorting

from PyQt5.QtWidgets import QWidget, QVBoxLayout, QLineEdit, QPushButton, QTableWidget, QTableWidgetItem, QHeaderView, QComboBox, QHBoxLayout, QMessageBox, QMenuBar
from controllers.buyer_controller import BuyerController
from views.buyer.cart_dialog import CartDialog
from views.buyer.product_details import ProductDetailsDialog

class BuyerDashboard(QWidget):
    def __init__(self, user):
        super().__init__()
        self.user = user
        self.controller = BuyerController(user['user_id'])
        
        layout = QVBoxLayout()
        
        # Sorting menu
        menubar = QMenuBar()
        sort_menu = menubar.addMenu("Sort By")
        sort_price_asc = sort_menu.addAction("Price Low to High")
        sort_price_asc.triggered.connect(lambda: self.sort_products('price ASC'))
        sort_price_desc = sort_menu.addAction("Price High to Low")
        sort_price_desc.triggered.connect(lambda: self.sort_products('price DESC'))
        layout.addWidget(menubar)
        
        search_layout = QHBoxLayout()
        self.search_input = QLineEdit()
        self.search_input.setPlaceholderText("Search products...")
        self.category_combo = QComboBox()
        self.category_combo.addItem("All Categories")
        self.category_combo.addItems(self.controller.get_categories())
        search_btn = QPushButton("Search")
        search_btn.clicked.connect(self.search_products)
        cart_btn = QPushButton("View Cart")
        cart_btn.clicked.connect(self.view_cart)
        
        search_layout.addWidget(self.search_input)
        search_layout.addWidget(self.category_combo)
        search_layout.addWidget(search_btn)
        search_layout.addWidget(cart_btn)
        layout.addLayout(search_layout)
        
        self.product_table = QTableWidget(0, 5)
        self.product_table.setHorizontalHeaderLabels(["Name", "Price", "Stock", "Category", "Actions"])
        self.product_table.horizontalHeader().setSectionResizeMode(QHeaderView.Stretch)
        self.product_table.cellClicked.connect(self.cell_clicked)
        layout.addWidget(self.product_table)
        
        self.setLayout(layout)
        self.load_products()
    
    def load_products(self, products=None, sort=None):
        if products is None:
            products = self.controller.get_all_products(sort)
        self.product_table.setRowCount(0)
        if not products:
            QMessageBox.information(self, "Info", "No products found")
            return
        for product in products:
            row = self.product_table.rowCount()
            self.product_table.insertRow(row)
            name_item = QTableWidgetItem(product['name'])
            name_item.setData(32, product['product_id'])
            self.product_table.setItem(row, 0, name_item)
            self.product_table.setItem(row, 1, QTableWidgetItem(f"${product['price']:.2f}"))
            self.product_table.setItem(row, 2, QTableWidgetItem(str(product['stock'])))
            self.product_table.setItem(row, 3, QTableWidgetItem(product['category'] or "N/A"))
            add_btn = QPushButton("Add to Cart")
            add_btn.clicked.connect(lambda _, p=product['product_id']: self.add_to_cart(p))
            self.product_table.setCellWidget(row, 4, add_btn)
    
    def cell_clicked(self, row, column):
        if column == 0:
            product_id = self.product_table.item(row, 0).data(32)
            dialog = ProductDetailsDialog(product_id, self.controller)
            dialog.exec_()
            self.load_products()
    
    def search_products(self):
        query = self.search_input.text().strip()
        category = self.category_combo.currentText() if self.category_combo.currentText() != "All Categories" else None
        products = self.controller.search_products(query, category)
        self.load_products(products)
    
    def sort_products(self, sort):
        products = self.controller.get_all_products(sort)
        self.load_products(products, sort)
    
    def add_to_cart(self, product_id):
        try:
            self.controller.add_to_cart(product_id)
            reply = QMessageBox.question(self, "Success", "Added to cart. View cart now?", QMessageBox.Yes | QMessageBox.No)
            if reply == QMessageBox.Yes:
                self.view_cart()
            self.load_products()
        except ValueError as e:
            QMessageBox.warning(self, "Error", str(e))
    
    def view_cart(self):
        dialog = CartDialog(self.user['user_id'])
        dialog.exec_()
        self.load_products()
