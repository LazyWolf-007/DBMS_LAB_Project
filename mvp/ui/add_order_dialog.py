from PyQt5.QtWidgets import (QDialog, QVBoxLayout, QLineEdit, QLabel, 
                             QDialogButtonBox, QFormLayout)

class AddOrderDialog(QDialog):
    def __init__(self, parent=None):
        super().__init__(parent)
        self.setWindowTitle("Add New Order")

        layout = QVBoxLayout(self)
        form_layout = QFormLayout()

        # Input fields for customer and address
        self.customer_name_input = QLineEdit()
        self.street_input = QLineEdit()
        self.city_input = QLineEdit()
        self.state_input = QLineEdit()
        self.postal_code_input = QLineEdit()

        # Add widgets to the form
        form_layout.addRow(QLabel("Customer Name:"), self.customer_name_input)
        form_layout.addRow(QLabel("Street Address:"), self.street_input)
        form_layout.addRow(QLabel("City:"), self.city_input)
        form_layout.addRow(QLabel("State:"), self.state_input)
        form_layout.addRow(QLabel("Postal Code:"), self.postal_code_input)

        # Dialog buttons
        self.button_box = QDialogButtonBox(QDialogButtonBox.Ok | QDialogButtonBox.Cancel)
        self.button_box.accepted.connect(self.accept)
        self.button_box.rejected.connect(self.reject)

        layout.addLayout(form_layout)
        layout.addWidget(self.button_box)

    def get_order_data(self):
        """Returns the entered data as a nested dictionary."""
        return {
            "customer_name": self.customer_name_input.text().strip(),
            "address": {
                "street_address": self.street_input.text().strip(),
                "city": self.city_input.text().strip(),
                "state": self.state_input.text().strip(),
                "postal_code": self.postal_code_input.text().strip()
            }
        }
