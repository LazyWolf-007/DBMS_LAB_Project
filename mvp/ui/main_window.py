from PyQt5.QtWidgets import QMainWindow, QWidget, QTabWidget, QVBoxLayout

# Import the custom tab widgets from their separate files
from ui.tabs.vehicle_tab import VehicleTab
from ui.tabs.driver_tab import DriverTab
from ui.tabs.order_tab import OrderTab

class MainWindow(QMainWindow):
    def __init__(self):
        super().__init__()

        # --- Basic Window Setup ---
        self.setWindowTitle("RouteOptima DBMS")
        self.setGeometry(100, 100, 1024, 768) # Made window slightly larger

        # --- Central Widget and Layout ---
        # This is the main container for all other UI elements.
        self.central_widget = QWidget()
        self.setCentralWidget(self.central_widget)
        self.layout = QVBoxLayout(self.central_widget)

        # --- Tab Widget ---
        # This will hold all our main feature tabs.
        self.tabs = QTabWidget()
        self.layout.addWidget(self.tabs)

        # --- Initialize and Add Tabs ---
        # The main window's only job is to create instances of our
        # tab widgets and add them to the QTabWidget.

        self.order_tab = OrderTab()
        self.tabs.addTab(self.order_tab, "Order Management")

        self.driver_tab = DriverTab()
        self.tabs.addTab(self.driver_tab, "Driver Management")
        
        self.vehicle_tab = VehicleTab()
        self.tabs.addTab(self.vehicle_tab, "Vehicle Management")
        
