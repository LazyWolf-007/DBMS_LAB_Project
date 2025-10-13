# ecommerce_app/views/buyer/profile.py
# Buyer profile view

from PyQt5.QtWidgets import QWidget, QVBoxLayout, QFormLayout, QLineEdit, QPushButton, QMessageBox
from controllers.buyer_controller import BuyerController
from models.user import Buyer

class ProfileView(QWidget):
    def __init__(self, user_id):
        super().__init__()
        self.controller = BuyerController(user_id)
        
        layout = QVBoxLayout()
        form_layout = QFormLayout()
        
        details = Buyer.get_details(user_id)
        self.address_input = QLineEdit(details['address'] if details else '')
        self.phone_input = QLineEdit(details['phone'] if details else '')
        
        form_layout.addRow("Address:", self.address_input)
        form_layout.addRow("Phone:", self.phone_input)
        
        save_btn = QPushButton("Save Changes")
        save_btn.clicked.connect(self.save)
        form_layout.addRow(save_btn)
        
        layout.addLayout(form_layout)
        self.setLayout(layout)
    
    def save(self):
        address = self.address_input.text().strip()
        phone = self.phone_input.text().strip()
        try:
            self.controller.update_profile(address, phone)
            QMessageBox.information(self, "Success", "Profile updated")
        except Exception as e:
            QMessageBox.warning(self, "Error", str(e))
