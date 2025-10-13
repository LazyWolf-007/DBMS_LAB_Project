import sys
from PyQt5.QtWidgets import (
    QApplication, QWidget, QVBoxLayout, QLineEdit,
    QPushButton, QLabel, QMessageBox, QFormLayout
)
from app.database import SessionLocal
from app.crud import authenticate_user
from main_window import MainWindow

class LoginWindow(QWidget):
    def __init__(self):
        super().__init__()
        self.main_window = None
        self.db = SessionLocal()
        self.init_ui()

    def init_ui(self):
        self.setWindowTitle('Seller Login')
        self.setGeometry(100, 100, 300, 150)

        layout = QVBoxLayout()
        form_layout = QFormLayout()

        self.email_input = QLineEdit()
        self.email_input.setPlaceholderText('seller@example.com')
        self.password_input = QLineEdit()
        self.password_input.setEchoMode(QLineEdit.Password)

        form_layout.addRow('Email:', self.email_input)
        form_layout.addRow('Password:', self.password_input)

        self.login_button = QPushButton('Login')
        self.login_button.clicked.connect(self.handle_login)

        layout.addLayout(form_layout)
        layout.addWidget(self.login_button)
        self.setLayout(layout)

    def handle_login(self):
        email = self.email_input.text()
        password = self.password_input.text()

        if not email or not password:
            QMessageBox.warning(self, 'Input Error', 'Email and password are required.')
            return

        user = authenticate_user(self.db, email, password)

        if user:
            print(f"Login successful for user: {user.email}")
            self.main_window = MainWindow(user)
            self.main_window.show()
            self.close()
        else:
            QMessageBox.critical(self, 'Login Failed', 'Invalid email or password.')

    def closeEvent(self, event):
        self.db.close()
        event.accept()

