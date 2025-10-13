import uuid
from sqlalchemy import Column, String, Boolean, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.database import Base

class User(Base):
    __tablename__ = "users"
    user_id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    first_name = Column(String)
    last_name = Column(String)
    phone_number = Column(String, unique=True)
    seller = relationship("Seller", back_populates="user", uselist=False, cascade="all, delete-orphan")

class Seller(Base):
    __tablename__ = "sellers"
    seller_id = Column(UUID(as_uuid=True), ForeignKey("users.user_id"), primary_key=True)
    business_name = Column(String, unique=True, nullable=False)
    is_verified = Column(Boolean, default=False)
    user = relationship("User", back_populates="seller")
    products = relationship("Product", back_populates="seller")

