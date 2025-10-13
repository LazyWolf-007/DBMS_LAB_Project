import sys
from PyQt5.QtWidgets import QApplication
from login_window import LoginWindow
from app.database import engine
from app.models import Base

def main():
    # This ensures database tables are created if they don't exist
    Base.metadata.create_all(bind=engine)

    app = QApplication(sys.argv)
    login = LoginWindow()
    login.show()
    sys.exit(app.exec_())

if __name__ == '__main__':
    main()

