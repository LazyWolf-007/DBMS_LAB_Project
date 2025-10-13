# Import all models here so that Base knows about them
from .users import User, Seller
from .products import Category, Product, ProductVariant
from .orders import Order, OrderItem
from app.database import Base

