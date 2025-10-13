# ecommerce_app/views/login_window.py
# Updated with validation for phone (buyer) and better UX

import re
from PyQt5.QtWidgets import QDialog, QVBoxLayout, QLineEdit, QPushButton, QComboBox, QMessageBox, QFormLayout, QTabWidget, QWidget, QLabel
from PyQt5.QtGui import QValidator, QIntValidator
from controllers.auth_controller import AuthController

class LoginWindow(QDialog):
    def __init__(self):
        super().__init__()
        self.setWindowTitle("Authentication")
        self.setFixedSize(400, 350)
        
        layout = QVBoxLayout()
        
        self.tabs = QTabWidget()
        self.login_tab = QWidget()
        self.register_tab = QWidget()
        self.tabs.addTab(self.login_tab, "Login")
        self.tabs.addTab(self.register_tab, "Register")
        
        # Login Tab
        login_layout = QFormLayout()
        self.login_username = QLineEdit()
        self.login_password = QLineEdit()
        self.login_password.setEchoMode(QLineEdit.Password)
        login_layout.addRow("Username:", self.login_username)
        login_layout.addRow("Password:", self.login_password)
        login_btn = QPushButton("Login")
        login_btn.clicked.connect(self.login)
        login_layout.addRow(login_btn)
        self.login_tab.setLayout(login_layout)
        
        # Register Tab
        register_layout = QFormLayout()
        self.reg_username = QLineEdit()
        self.reg_password = QLineEdit()
        self.reg_password.setEchoMode(QLineEdit.Password)
        self.reg_email = QLineEdit()
        self.reg_role = QComboBox()
        self.reg_role.addItems(['buyer', 'seller'])
        self.reg_role.currentIndexChanged.connect(self.update_register_fields)
        register_layout.addRow("Username:", self.reg_username)
        register_layout.addRow("Password:", self.reg_password)
        register_layout.addRow("Email:", self.reg_email)
        register_layout.addRow("Role:", self.reg_role)
        
        self.additional_fields = QFormLayout()
        register_layout.addRow(self.additional_fields)
        
        reg_btn = QPushButton("Register")
        reg_btn.clicked.connect(self.register)
        register_layout.addRow(reg_btn)
        self.register_tab.setLayout(register_layout)
        
        self.update_register_fields()  # Initial setup
        
        layout.addWidget(self.tabs)
        self.setLayout(layout)
    
    def update_register_fields(self):
        # Clear previous fields
        for i in reversed(range(self.additional_fields.count())):
            self.additional_fields.itemAt(i).widget().deleteLater() if self.additional_fields.itemAt(i).widget() else None
        
        role = self.reg_role.currentText()
        if role == 'buyer':
            self.reg_address = QLineEdit()
            self.reg_phone = QLineEdit()
            self.reg_phone.setValidator(QIntValidator())  # Only numbers
            self.additional_fields.addRow("Address:", self.reg_address)
            self.additional_fields.addRow("Phone:", self.reg_phone)
        elif role == 'seller':
            self.reg_store_name = QLineEdit()
            self.reg_bank_details = QLineEdit()
            self.additional_fields.addRow("Store Name:", self.reg_store_name)
            self.additional_fields.addRow("Bank Details:", self.reg_bank_details)
    
    def validate_email(self, email):
        pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
        return re.match(pattern, email) is not None
    
    def login(self):
        username = self.login_username.text().strip()
        password = self.login_password.text()
        if not username or not password:
            QMessageBox.warning(self, "Error", "Username and password are required")
            return
        user = AuthController.login(username, password)
        if user:
            self.user = user
            self.accept()
        else:
            QMessageBox.warning(self, "Error", "Invalid credentials")
    
    def register(self):
        username = self.reg_username.text().strip()
        password = self.reg_password.text()
        email = self.reg_email.text().strip()
        role = self.reg_role.currentText()
        
        if not username or not password or not email:
            QMessageBox.warning(self, "Error", "All fields are required")
            return
        if not self.validate_email(email):
            QMessageBox.warning(self, "Error", "Invalid email format")
            return
        
        additional_data = {}
        if role == 'buyer':
            additional_data['address'] = self.reg_address.text().strip()
            additional_data['phone'] = self.reg_phone.text().strip()
            if not additional_data['phone'].isdigit():
                QMessageBox.warning(self, "Error", "Phone must be numeric")
                return
        elif role == 'seller':
            additional_data['store_name'] = self.reg_store_name.text().strip()
            additional_data['bank_details'] = self.reg_bank_details.text().strip()
        
        try:
            user_id = AuthController.register(username, password, email, role, additional_data)
            QMessageBox.information(self, "Success", "Registered successfully. Please switch to Login tab.")
            self.tabs.setCurrentIndex(0)
        except Exception as e:
            QMessageBox.warning(self, "Error", f"Registration failed: {str(e)}")
