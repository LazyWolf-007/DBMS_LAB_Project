import enum
from datetime import datetime
from sqlalchemy import Column, Integer, String, ForeignKey, Enum, DateTime, Text
from sqlalchemy.orm import relationship, declarative_base

# Base class for our models to inherit from
Base = declarative_base()

# --- Enums for Data Integrity ---
class OrderStatusEnum(enum.Enum):
    PENDING = "Pending"
    ASSIGNED = "Assigned"
    IN_TRANSIT = "In Transit"
    DELIVERED = "Delivered"
    CANCELLED = "Cancelled"

# --- New Table: Vehicles ---
class Vehicle(Base):
    __tablename__ = 'vehicles'
    id = Column(Integer, primary_key=True)
    license_plate = Column(String(50), nullable=False, unique=True, index=True)
    make = Column(String(50))
    model = Column(String(50))
    capacity_kg = Column(Integer, default=100) # More descriptive capacity

    # Relationship: A vehicle can be assigned to many drivers over time
    drivers = relationship("Driver", back_populates="vehicle")

class Driver(Base):
    __tablename__ = 'drivers'
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    phone_number = Column(String(20), unique=True)
    
    # Foreign Key to the vehicle they are CURRENTLY assigned
    vehicle_id = Column(Integer, ForeignKey('vehicles.id'), nullable=True)
    
    # Relationship to the Vehicle model
    vehicle = relationship("Vehicle", back_populates="drivers")
    # Relationship to their assigned orders
    orders = relationship("Order", back_populates="driver")

# --- New Table: Addresses ---
class Address(Base):
    __tablename__ = 'addresses'
    id = Column(Integer, primary_key=True)
    street_address = Column(String(255), nullable=False)
    city = Column(String(100), nullable=False, index=True)
    state = Column(String(100))
    postal_code = Column(String(20), index=True)
    
    # This links the address back to the order
    order = relationship("Order", back_populates="delivery_address", uselist=False)

class Order(Base):
    __tablename__ = 'orders'
    id = Column(Integer, primary_key=True, index=True)
    customer_name = Column(String(100), nullable=False)
    
    # Foreign Key to the Address table
    address_id = Column(Integer, ForeignKey('addresses.id'), nullable=False)
    
    # Foreign Key to the Driver table
    driver_id = Column(Integer, ForeignKey('drivers.id'), nullable=True)

    # --- Relationships ---
    delivery_address = relationship("Address", back_populates="order")
    driver = relationship("Driver", back_populates="orders")
    status_history = relationship("OrderStatusHistory", back_populates="order", cascade="all, delete-orphan")

    @property
    def current_status(self) -> OrderStatusEnum:
        """A helper to easily get the most recent status of the order."""
        if not self.status_history:
            return None
        return max(self.status_history, key=lambda x: x.timestamp).status

# --- New Table: OrderStatusHistory ---
class OrderStatusHistory(Base):
    __tablename__ = 'order_status_history'
    id = Column(Integer, primary_key=True)
    order_id = Column(Integer, ForeignKey('orders.id'), nullable=False, index=True)
    status = Column(Enum(OrderStatusEnum, name="order_status_enum", create_type=False), nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow, nullable=False)
    notes = Column(Text, nullable=True)

    order = relationship("Order", back_populates="status_history")
