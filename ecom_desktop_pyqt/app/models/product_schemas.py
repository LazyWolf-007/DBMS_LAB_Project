from pydantic import BaseModel
import uuid
from typing import List, Optional, Dict, Any

class ProductVariantBase(BaseModel):
    sku: str
    attributes: Optional[Dict[str, Any]] = None
    price: float
    stock_quantity: int

class ProductVariantCreate(ProductVariantBase):
    pass

class ProductVariant(ProductVariantBase):
    variant_id: uuid.UUID
    product_id: uuid.UUID
    class Config:
        orm_mode = True

class ProductBase(BaseModel):
    name: str
    description: Optional[str] = None
    brand: Optional[str] = None
    category_id: int

class ProductCreate(ProductBase):
    pass

class Product(ProductBase):
    product_id: uuid.UUID
    seller_id: uuid.UUID
    variants: List[ProductVariant] = []
    class Config:
        orm_mode = True

