from app.database import SessionLocal, engine
from app.models import users, products
from passlib.context import CryptContext
import uuid

db = SessionLocal()
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def seed_data():
    print("Seeding database...")
    db.query(products.ProductVariant).delete()
    db.query(products.Product).delete()
    db.query(products.Category).delete()
    db.query(users.Seller).delete()
    db.query(users.User).delete()
    db.commit()
    print("Cleared existing data.")

    cat_electronics = products.Category(name="Electronics")
    cat_apparel = products.Category(name="Apparel")
    db.add_all([cat_electronics, cat_apparel])
    db.commit()
    cat_mobiles = products.Category(name="Mobile Phones", parent=cat_electronics)
    cat_laptops = products.Category(name="Laptops", parent=cat_electronics)
    cat_shirts = products.Category(name="T-Shirts", parent=cat_apparel)
    db.add_all([cat_mobiles, cat_laptops, cat_shirts])
    db.commit()
    print("Created categories.")

    seller_user_id = uuid.UUID("a1b2c3d4-e5f6-7890-1234-567890abcdef")
    hashed_password = pwd_context.hash("password123")
    seller_user = users.User(
        user_id=seller_user_id, email="seller@example.com",
        password_hash=hashed_password, first_name="Test", last_name="Seller"
    )
    seller_profile = users.Seller(
        seller_id=seller_user_id, business_name="Test Seller Electronics", user=seller_user
    )
    db.add(seller_user)
    db.add(seller_profile)
    db.commit()
    print(f"Created seller with ID: {seller_user_id}")

    product1 = products.Product(
        name="Gemini Phone X1", description="A flagship smartphone.",
        brand="Google AI", category_id=cat_mobiles.category_id, seller_id=seller_user_id
    )
    product2 = products.Product(
        name="Developer Pro Laptop", description="High-performance laptop.",
        brand="DevBook", category_id=cat_laptops.category_id, seller_id=seller_user_id
    )
    db.add_all([product1, product2])
    db.commit()
    print("Created products.")

    v1_p1 = products.ProductVariant(
        product_id=product1.product_id, sku="GPX1-BLK-128",
        attributes={"color": "Black", "storage": "128GB"}, price=79999.00, stock_quantity=50
    )
    v2_p1 = products.ProductVariant(
        product_id=product1.product_id, sku="GPX1-WHT-256",
        attributes={"color": "White", "storage": "256GB"}, price=89999.00, stock_quantity=30
    )
    v1_p2 = products.ProductVariant(
        product_id=product2.product_id, sku="DPL-16-512",
        attributes={"ram": "16GB", "storage": "512GB SSD"}, price=120000.00, stock_quantity=25
    )
    db.add_all([v1_p1, v2_p1, v1_p2])
    db.commit()
    print("Created product variants.")
    print("Database seeding complete!")

if __name__ == "__main__":
    seed_data()
    db.close()

