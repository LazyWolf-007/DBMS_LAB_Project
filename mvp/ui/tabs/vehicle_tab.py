from PyQt5.QtWidgets import (QWidget, QVBoxLayout, QPushButton, QTableWidget, 
                             QTableWidgetItem, QMessageBox, QDialog)
from ui.add_vehicle_dialog import AddVehicleDialog
from database.session import SessionLocal
from database.models import Vehicle

class VehicleTab(QWidget):
    def __init__(self, parent=None):
        super().__init__(parent)
        
        # Main layout for this tab
        layout = QVBoxLayout(self)
        
        # Table to display vehicles
        self.vehicle_table = QTableWidget()
        self.vehicle_table.setColumnCount(4)
        self.vehicle_table.setHorizontalHeaderLabels(["ID", "License Plate", "Make/Model", "Capacity (kg)"])
        self.vehicle_table.setEditTriggers(QTableWidget.NoEditTriggers)
        
        # Button to add new vehicle
        self.add_vehicle_button = QPushButton("Add New Vehicle")
        self.add_vehicle_button.clicked.connect(self.show_add_vehicle_dialog)

        layout.addWidget(self.vehicle_table)
        layout.addWidget(self.add_vehicle_button)
        
        # Initial data load
        self.load_vehicles()

    def load_vehicles(self):
        """Loads vehicle data from the DB and populates the table."""
        self.vehicle_table.setRowCount(0)
        session = SessionLocal()
        try:
            vehicles = session.query(Vehicle).order_by(Vehicle.id).all()
            for vehicle in vehicles:
                row_position = self.vehicle_table.rowCount()
                self.vehicle_table.insertRow(row_position)
                
                self.vehicle_table.setItem(row_position, 0, QTableWidgetItem(str(vehicle.id)))
                self.vehicle_table.setItem(row_position, 1, QTableWidgetItem(vehicle.license_plate))
                self.vehicle_table.setItem(row_position, 2, QTableWidgetItem(f"{vehicle.make} {vehicle.model}"))
                self.vehicle_table.setItem(row_position, 3, QTableWidgetItem(str(vehicle.capacity_kg)))
        finally:
            session.close()

    def show_add_vehicle_dialog(self):
        """Opens the dialog to add a new vehicle and handles the result."""
        dialog = AddVehicleDialog(self)
        if dialog.exec() == QDialog.Accepted:
            data = dialog.get_vehicle_data()
            
            if not data["license_plate"]:
                QMessageBox.warning(self, "Input Error", "License plate cannot be empty.")
                return

            session = SessionLocal()
            try:
                new_vehicle = Vehicle(**data)
                session.add(new_vehicle)
                session.commit()
                QMessageBox.information(self, "Success", "Vehicle added successfully.")
                self.load_vehicles()
            except Exception as e:
                session.rollback()
                QMessageBox.critical(self, "Database Error", f"Could not add vehicle: {e}")
            finally:
                session.close()
