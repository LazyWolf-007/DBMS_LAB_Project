from PyQt5.QtWidgets import (
    QMainWindow, QWidget, QVBoxLayout, QHBoxLayout,
    QPushButton, QLabel, QGridLayout, QStackedWidget
)
from PyQt5.QtCore import Qt
from app.crud import get_products_by_seller
from app.database import SessionLocal
from product_page import ProductPage

class MainWindow(QMainWindow):
    def __init__(self, user):
        super().__init__()
        self.user = user
        self.db = SessionLocal()

        self.setWindowTitle('RouteOptima E-Com - Seller Dashboard')
        self.setGeometry(100, 100, 1280, 800)

        self.central_widget = QWidget()
        self.setCentralWidget(self.central_widget)
        
        self.main_layout = QHBoxLayout(self.central_widget)
        
        self._create_sidebar()
        self._create_main_content_area()
        self._connect_signals()

    def _create_sidebar(self):
        sidebar_widget = QWidget()
        sidebar_layout = QVBoxLayout(sidebar_widget)
        sidebar_widget.setFixedWidth(200)
        sidebar_widget.setStyleSheet("background-color: #f8f9fa; border-right: 1px solid #dee2e6;")

        title = QLabel("Seller Panel")
        title.setAlignment(Qt.AlignCenter)
        title.setStyleSheet("font-size: 20px; font-weight: bold; margin-bottom: 20px; padding: 10px;")
        
        self.dashboard_button = QPushButton("Dashboard")
        self.orders_button = QPushButton("Orders")
        self.products_button = QPushButton("Products")
        
        for btn in [self.dashboard_button, self.orders_button, self.products_button]:
            btn.setStyleSheet("""
                QPushButton { text-align: left; padding: 10px; border: none; font-size: 14px; }
                QPushButton:hover { background-color: #e9ecef; }
            """)

        sidebar_layout.addWidget(title)
        sidebar_layout.addWidget(self.dashboard_button)
        sidebar_layout.addWidget(self.orders_button)
        sidebar_layout.addWidget(self.products_button)
        sidebar_layout.addStretch()

        self.main_layout.addWidget(sidebar_widget)

    def _create_main_content_area(self):
        self.stacked_widget = QStackedWidget()
        
        dashboard_widget = QWidget()
        dashboard_layout = QVBoxLayout(dashboard_widget)
        header_label = QLabel(f"Dashboard - Welcome, {self.user.first_name}!")
        header_label.setStyleSheet("font-size: 24px; font-weight: bold;")
        kpi_grid_widget = self._create_kpi_grid()
        dashboard_layout.addWidget(header_label)
        dashboard_layout.addWidget(kpi_grid_widget)
        dashboard_layout.addStretch()

        self.product_page = ProductPage(seller_id=self.user.user_id)
        
        self.stacked_widget.addWidget(dashboard_widget)
        self.stacked_widget.addWidget(self.product_page)
        
        self.main_layout.addWidget(self.stacked_widget)

    def _create_kpi_grid(self):
        grid_widget = QWidget()
        grid_layout = QGridLayout(grid_widget)
        
        products = get_products_by_seller(self.db, self.user.user_id)
        total_products_count = str(len(products))

        revenue_card = self._create_kpi_card("Today's Revenue", "₹1,12,500")
        orders_card = self._create_kpi_card("Orders to Fulfill", "12")
        low_stock_card = self._create_kpi_card("Low Stock Items", "3")
        total_products_card = self._create_kpi_card("Total Products", total_products_count)
        
        grid_layout.addWidget(revenue_card, 0, 0)
        grid_layout.addWidget(orders_card, 0, 1)
        grid_layout.addWidget(low_stock_card, 1, 0)
        grid_layout.addWidget(total_products_card, 1, 1)
        
        return grid_widget

    def _create_kpi_card(self, title, value):
        card = QWidget()
        card.setStyleSheet("background-color: white; border-radius: 8px; padding: 15px;")
        layout = QVBoxLayout(card)
        title_label = QLabel(title)
        title_label.setStyleSheet("font-size: 14px; color: #6c757d;")
        value_label = QLabel(value)
        value_label.setStyleSheet("font-size: 28px; font-weight: bold; color: #212529;")
        layout.addWidget(title_label)
        layout.addWidget(value_label)
        return card

    def _connect_signals(self):
        self.dashboard_button.clicked.connect(lambda: self.stacked_widget.setCurrentIndex(0))
        self.products_button.clicked.connect(lambda: self.stacked_widget.setCurrentIndex(1))

    def closeEvent(self, event):
        self.db.close()
        event.accept()

