# ecommerce_app/controllers/utils.py
# Utility functions

import logging

logging.basicConfig(filename='app.log', level=logging.INFO)

def log_action(action):
    logging.info(action)
