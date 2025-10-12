from PyQt5.QtWidgets import (QDialog, QVBoxLayout, QLabel, 
                             QDialogButtonBox, QFormLayout, QComboBox)
from database.session import SessionLocal
from database.models import Driver

class AssignDriverDialog(QDialog):
    def __init__(self, parent=None):
        super().__init__(parent)
        self.setWindowTitle("Assign Driver to Order")

        layout = QVBoxLayout(self)
        form_layout = QFormLayout()

        # Input fields
        self.driver_select = QComboBox()

        form_layout.addRow(QLabel("Select an available driver:"), self.driver_select)
        
        # Populate the driver dropdown
        self.load_available_drivers()

        # Dialog buttons
        self.button_box = QDialogButtonBox(QDialogButtonBox.Ok | QDialogButtonBox.Cancel)
        self.button_box.accepted.connect(self.accept)
        self.button_box.rejected.connect(self.reject)

        layout.addLayout(form_layout)
        layout.addWidget(self.button_box)

    def load_available_drivers(self):
        """Fetches all drivers from the DB to populate the dropdown."""
        session = SessionLocal()
        try:
            # For this MVP, we'll list all drivers. A future version could filter by capacity or location.
            drivers = session.query(Driver).all()
            for driver in drivers:
                # The text is the driver's name, the data stored is their unique ID
                self.driver_select.addItem(driver.name, driver.id)
        finally:
            session.close()

    def get_selected_driver_id(self):
        """Returns the ID of the selected driver."""
        return self.driver_select.currentData()
