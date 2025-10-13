from pydantic import BaseModel, EmailStr
import uuid
from typing import Optional

class UserBase(BaseModel):
    email: EmailStr
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    phone_number: Optional[str] = None

class UserCreate(UserBase):
    password: str

class User(UserBase):
    user_id: uuid.UUID
    class Config:
        orm_mode = True

class SellerBase(BaseModel):
    business_name: str

class SellerCreate(SellerBase):
    pass

class Seller(SellerBase):
    seller_id: uuid.UUID
    is_verified: bool
    user: User
    class Config:
        orm_mode = True

