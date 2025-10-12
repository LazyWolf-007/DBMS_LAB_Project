from PyQt5.QtWidgets import (QDialog, QVBoxLayout, QLineEdit, QLabel, 
                             QDialogButtonBox, QFormLayout, QSpinBox)

class AddVehicleDialog(QDialog):
    def __init__(self, parent=None):
        super().__init__(parent)
        self.setWindowTitle("Add New Vehicle")

        # Layouts
        layout = QVBoxLayout(self)
        form_layout = QFormLayout()

        # Input fields
        self.license_plate_input = QLineEdit()
        self.make_input = QLineEdit()
        self.model_input = QLineEdit()
        self.capacity_input = QSpinBox()
        self.capacity_input.setRange(1, 10000) # Set a reasonable range
        self.capacity_input.setValue(100)
        
        # Add widgets to form layout
        form_layout.addRow(QLabel("License Plate:"), self.license_plate_input)
        form_layout.addRow(QLabel("Make:"), self.make_input)
        form_layout.addRow(QLabel("Model:"), self.model_input)
        form_layout.addRow(QLabel("Capacity (kg):"), self.capacity_input)

        # Dialog buttons (OK and Cancel)
        self.button_box = QDialogButtonBox(QDialogButtonBox.Ok | QDialogButtonBox.Cancel)
        self.button_box.accepted.connect(self.accept)
        self.button_box.rejected.connect(self.reject)

        layout.addLayout(form_layout)
        layout.addWidget(self.button_box)
        self.setLayout(layout)

    def get_vehicle_data(self):
        """Returns the entered data as a dictionary."""
        return {
            "license_plate": self.license_plate_input.text().strip(),
            "make": self.make_input.text().strip(),
            "model": self.model_input.text().strip(),
            "capacity_kg": self.capacity_input.value()
        }
