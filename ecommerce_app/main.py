# ecommerce_app/main.py
# Updated to load QSS for styling and clean exit

import sys
from PyQt5.QtWidgets import QApplication, QDialog
from PyQt5.QtGui import QFontDatabase
from models.database import create_tables
from views.login_window import LoginWindow
from views.main_window import MainWindow

if __name__ == '__main__':
    create_tables()
    app = QApplication(sys.argv)
    
    # Load styling
    with open('assets/styles/app.qss', 'r') as f:
        app.setStyleSheet(f.read())
    
    login = LoginWindow()
    if login.exec_() == QDialog.Accepted:
        user = login.user
        main = MainWindow(user)
        main.show()
    
    sys.exit(app.exec_())
