# ecommerce_app/controllers/auth_controller.py
# Authentication controller

from models.user import User

class AuthController:
    @staticmethod
    def register(username, password, email, role, additional_data):
        return User.register(username, password, email, role, additional_data)

    @staticmethod
    def login(username, password):
        return User.login(username, password)
