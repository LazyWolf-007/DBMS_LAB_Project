from PyQt5.QtWidgets import (QWidget, QVBoxLayout, QPushButton, QTableWidget, 
                             QTableWidgetItem, QMessageBox, QDialog)
from ui.add_driver_dialog import AddDriverDialog
from database.session import SessionLocal
from database.models import Driver

class DriverTab(QWidget):
    def __init__(self, parent=None):
        super().__init__(parent)
        
        layout = QVBoxLayout(self)
        
        self.driver_table = QTableWidget()
        self.driver_table.setColumnCount(4)
        self.driver_table.setHorizontalHeaderLabels(["ID", "Name", "Phone Number", "Assigned Vehicle"])
        self.driver_table.setEditTriggers(QTableWidget.NoEditTriggers)
        
        self.add_driver_button = QPushButton("Add New Driver")
        self.add_driver_button.clicked.connect(self.show_add_driver_dialog)

        layout.addWidget(self.driver_table)
        layout.addWidget(self.add_driver_button)
        
        self.load_drivers()

    def load_drivers(self):
        """Loads driver data from the DB and populates the table."""
        self.driver_table.setRowCount(0)
        session = SessionLocal()
        try:
            # SQLAlchemy's relationships make accessing vehicle data easy
            drivers = session.query(Driver).order_by(Driver.id).all()
            for driver in drivers:
                row_position = self.driver_table.rowCount()
                self.driver_table.insertRow(row_position)
                
                # Using the relationship to get the vehicle's license plate
                vehicle_plate = driver.vehicle.license_plate if driver.vehicle else "N/A"
                
                self.driver_table.setItem(row_position, 0, QTableWidgetItem(str(driver.id)))
                self.driver_table.setItem(row_position, 1, QTableWidgetItem(driver.name))
                self.driver_table.setItem(row_position, 2, QTableWidgetItem(driver.phone_number))
                self.driver_table.setItem(row_position, 3, QTableWidgetItem(vehicle_plate))
        finally:
            session.close()

    def show_add_driver_dialog(self):
        """Opens the dialog to add a new driver."""
        dialog = AddDriverDialog(self)
        if dialog.exec() == QDialog.Accepted:
            data = dialog.get_driver_data()
            
            if not data["name"] or not data["phone_number"]:
                QMessageBox.warning(self, "Input Error", "Name and phone number are required.")
                return

            session = SessionLocal()
            try:
                new_driver = Driver(**data)
                session.add(new_driver)
                session.commit()
                QMessageBox.information(self, "Success", "Driver added successfully.")
                self.load_drivers()
            except Exception as e:
                session.rollback()
                QMessageBox.critical(self, "Database Error", f"Could not add driver: {e}")
            finally:
                session.close()
