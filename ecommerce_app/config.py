# ecommerce_app/config.py
# Constants and settings for the application

import os

# Database path
DB_PATH = os.path.join(os.path.dirname(__file__), 'ecommerce.db')

# App settings
APP_NAME = "E-Commerce App"
APP_VERSION = "1.0"
WINDOW_SIZE = (1200, 800)

# Hashing settings
HASH_ALGORITHM = 'sha256'

# Categories (predefined for demo)
PREDEFINED_CATEGORIES = ['Electronics', 'Clothing', 'Books', 'Home & Kitchen']
