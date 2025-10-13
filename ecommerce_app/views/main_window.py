# ecommerce_app/views/main_window.py
# Added toolbar with logout button for better visibility

from PyQt5.QtWidgets import QMainWindow, QTabWidget, QWidget, QVBoxLayout, QPushButton, QToolBar, QAction
from PyQt5.QtCore import Qt
from views.buyer.dashboard import BuyerDashboard
from views.buyer.order_history import OrderHistoryView
from views.buyer.profile import ProfileView
from views.seller.dashboard import SellerDashboard
from views.seller.analytics import AnalyticsView
from views.seller.order_management import OrderManagementView
from views.seller.add_product import AddProductDialog
from controllers.seller_controller import SellerController
from views.login_window import LoginWindow

class MainWindow(QMainWindow):
    def __init__(self, user):
        super().__init__()
        self.setWindowTitle("E-Commerce App")
        self.resize(1200, 800)
        self.user = user
        
        # Toolbar for logout (top-right, visible)
        toolbar = QToolBar("Main Toolbar")
        toolbar.setMovable(False)
        self.addToolBar(Qt.TopToolBarArea, toolbar)
        
        spacer = QWidget()
        spacer.setSizePolicy(QSizePolicy.Expanding, QSizePolicy.Expanding)
        toolbar.addWidget(spacer)
        
        logout_btn = QPushButton("Logout")
        logout_btn.clicked.connect(self.logout)
        toolbar.addWidget(logout_btn)
        
        # Existing menu for redundancy
        menubar = self.menuBar()
        file_menu = menubar.addMenu("File")
        logout_action = QAction("Logout", self)
        logout_action.triggered.connect(self.logout)
        file_menu.addAction(logout_action)
        
        central_widget = QWidget()
        layout = QVBoxLayout(central_widget)
        
        self.tabs = QTabWidget()
        if user['role'] == 'buyer':
            self.tabs.addTab(BuyerDashboard(self.user), "Shop")
            self.tabs.addTab(OrderHistoryView(self.user['user_id']), "Order History")
            self.tabs.addTab(ProfileView(self.user['user_id']), "Profile")
        elif user['role'] == 'seller':
            self.tabs.addTab(SellerDashboard(self.user), "Dashboard")
            add_tab = QWidget()
            add_layout = QVBoxLayout(add_tab)
            add_btn = QPushButton("Open Add Product")
            add_btn.clicked.connect(lambda: AddProductDialog(SellerController(self.user['user_id'])).exec_())
            add_layout.addWidget(add_btn)
            self.tabs.addTab(add_tab, "Add Product")
            self.tabs.addTab(OrderManagementView(self.user['user_id']), "Orders")
            self.tabs.addTab(AnalyticsView(self.user['user_id']), "Analytics")
        
        layout.addWidget(self.tabs)
        self.setCentralWidget(central_widget)
    
    def logout(self):
        reply = QMessageBox.question(self, "Logout", "Are you sure you want to logout?", QMessageBox.Yes | QMessageBox.No)
        if reply == QMessageBox.Yes:
            self.close()
            # Reopen login cleanly
            login = LoginWindow()
            if login.exec_() == QDialog.Accepted:
                user = login.user
                main = MainWindow(user)
                main.show()
