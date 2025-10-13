from sqlalchemy.orm import Session
from . import models, schemas
from passlib.context import CryptContext
import uuid

# Password hashing setup
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# --- USER & SELLER CRUD FUNCTIONS ---

def get_user_by_email(db: Session, email: str):
    return db.query(models.users.User).filter(models.users.User.email == email).first()

def create_seller(db: Session, user: schemas.user_schemas.UserCreate, seller_info: schemas.user_schemas.SellerCreate):
    hashed_password = pwd_context.hash(user.password)
    db_user = models.users.User(
        email=user.email, password_hash=hashed_password,
        first_name=user.first_name, last_name=user.last_name,
        phone_number=user.phone_number
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)

    db_seller = models.users.Seller(
        seller_id=db_user.user_id, business_name=seller_info.business_name
    )
    db.add(db_seller)
    db.commit()
    db.refresh(db_seller)
    return db_user

def authenticate_user(db: Session, email: str, plain_password: str):
    """
    Authenticates a user by email and password.
    Returns the user object if successful, None otherwise.
    """
    user = get_user_by_email(db, email)
    if not user:
        return None # User not found
    if not pwd_context.verify(plain_password, user.password_hash):
        return None # Incorrect password
    
    # Authentication successful
    return user

# --- PRODUCT CRUD FUNCTIONS ---

def get_products_by_seller(db: Session, seller_id: uuid.UUID, skip: int = 0, limit: int = 100):
    """Fetches all products associated with a specific seller."""
    return db.query(models.products.Product).filter(models.products.Product.seller_id == seller_id).offset(skip).limit(limit).all()
