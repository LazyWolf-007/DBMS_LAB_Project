import sys
from PyQt5.QtWidgets import QApplication
from ui.main_window import MainWindow
from database.init_db import init_db
from ui.theme import dark_theme_palette

def main():
    """
    Main function to initialize and run the application.
    """
    # 1. Initialize the database
    # This ensures all tables are created according to the models.
    # It's safe to run this every time; it won't re-create existing tables.
    init_db()
    
    # 2. Create the Qt Application instance
    app = QApplication(sys.argv)
    
    # 3. Apply the visual theme and style
    # "Fusion" provides a clean, modern look across platforms.
    app.setStyle("Fusion")
    app.setPalette(dark_theme_palette())
    
    # 4. Create and show the main window
    window = MainWindow()
    window.show()
    
    # 5. Start the application's event loop
    # This line blocks until the user closes the application.
    sys.exit(app.exec_())

if __name__ == "__main__":
    main()
