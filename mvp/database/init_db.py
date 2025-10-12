from database.session import engine
from database.models import Base

def init_db():
    """
    Creates all database tables based on the defined models.
    """
    print("Creating database tables...")
    # The magic line that creates tables from all models that inherit from Base
    Base.metadata.create_all(bind=engine)
    print("Tables created successfully.")

if __name__ == "__main__":
    init_db()
