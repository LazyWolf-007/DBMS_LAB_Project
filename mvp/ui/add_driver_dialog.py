from PyQt5.QtWidgets import (QDialog, QVBoxLayout, QLineEdit, QLabel, 
                             QDialogButtonBox, QFormLayout, QComboBox)
from database.session import SessionLocal
from database.models import Vehicle

class AddDriverDialog(QDialog):
    def __init__(self, parent=None):
        super().__init__(parent)
        self.setWindowTitle("Add New Driver")

        layout = QVBoxLayout(self)
        form_layout = QFormLayout()

        # Input fields
        self.name_input = QLineEdit()
        self.phone_input = QLineEdit()
        self.vehicle_select = QComboBox() # Dropdown for vehicle selection

        form_layout.addRow(QLabel("Full Name:"), self.name_input)
        form_layout.addRow(QLabel("Phone Number:"), self.phone_input)
        form_layout.addRow(QLabel("Assign Vehicle:"), self.vehicle_select)
        
        # Populate the vehicle dropdown
        self.load_available_vehicles()

        # Dialog buttons
        self.button_box = QDialogButtonBox(QDialogButtonBox.Ok | QDialogButtonBox.Cancel)
        self.button_box.accepted.connect(self.accept)
        self.button_box.rejected.connect(self.reject)

        layout.addLayout(form_layout)
        layout.addWidget(self.button_box)

    def load_available_vehicles(self):
        """Fetches unassigned vehicles from the DB to populate the dropdown."""
        self.vehicle_select.addItem("None", None) # Option for no vehicle
        session = SessionLocal()
        try:
            # Query for vehicles that are not linked to any driver
            available_vehicles = session.query(Vehicle).filter(Vehicle.drivers == None).all()
            for vehicle in available_vehicles:
                # Display text is the license plate, user data is the vehicle's ID
                self.vehicle_select.addItem(vehicle.license_plate, vehicle.id)
        finally:
            session.close()

    def get_driver_data(self):
        """Returns the entered data, including the selected vehicle ID."""
        return {
            "name": self.name_input.text().strip(),
            "phone_number": self.phone_input.text().strip(),
            "vehicle_id": self.vehicle_select.currentData() # Gets the stored ID
        }
