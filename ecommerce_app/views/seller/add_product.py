# ecommerce_app/views/seller/add_product.py
# Add/Edit product dialog

from PyQt5.QtWidgets import QDialog, QVBoxLayout, QFormLayout, QLineEdit, QPushButton, QSpinBox, QDoubleSpinBox, QComboBox, QFileDialog, QMessageBox
from config import PREDEFINED_CATEGORIES

class AddProductDialog(QDialog):
    def __init__(self, controller, product=None):
        super().__init__()
        self.setWindowTitle("Add/Edit Product")
        self.setFixedSize(400, 400)
        self.controller = controller
        self.product = product
        
        layout = QVBoxLayout()
        form_layout = QFormLayout()
        
        self.name_input = QLineEdit(product['name'] if product else '')
        self.description_input = QLineEdit(product['description'] if product else '')
        self.price_input = QDoubleSpinBox()
        self.price_input.setRange(0.01, 1000000)
        self.price_input.setValue(product['price'] if product else 0.01)
        self.stock_input = QSpinBox()
        self.stock_input.setRange(0, 1000000)
        self.stock_input.setValue(product['stock'] if product else 0)
        self.category_combo = QComboBox()
        self.category_combo.addItems(PREDEFINED_CATEGORIES)
        if product and product['category'] in PREDEFINED_CATEGORIES:
            self.category_combo.setCurrentText(product['category'])
        self.image_path = QLineEdit(product['image_path'] if product else '')
        browse_btn = QPushButton("Browse Image")
        browse_btn.clicked.connect(self.browse_image)
        
        form_layout.addRow("Name:", self.name_input)
        form_layout.addRow("Description:", self.description_input)
        form_layout.addRow("Price:", self.price_input)
        form_layout.addRow("Stock:", self.stock_input)
        form_layout.addRow("Category:", self.category_combo)
        form_layout.addRow("Image:", self.image_path)
        form_layout.addRow("", browse_btn)
        
        save_btn = QPushButton("Save")
        save_btn.clicked.connect(self.save)
        
        layout.addLayout(form_layout)
        layout.addWidget(save_btn)
        self.setLayout(layout)
    
    def browse_image(self):
        file_path, _ = QFileDialog.getOpenFileName(self, "Select Image", "", "Images (*.png *.jpg *.jpeg)")
        if file_path:
            self.image_path.setText(file_path)
    
    def save(self):
        name = self.name_input.text().strip()
        description = self.description_input.text().strip()
        price = self.price_input.value()
        stock = self.stock_input.value()
        category = self.category_combo.currentText()
        image_path = self.image_path.text().strip()
        
        if not name or price <= 0 or stock < 0:
            QMessageBox.warning(self, "Error", "Name is required, price must be positive, and stock cannot be negative")
            return
        
        try:
            if self.product:
                self.controller.update_product(self.product['product_id'], name, description, price, stock, category, image_path)
            else:
                self.controller.add_product(name, description, price, stock, category, image_path)
            self.accept()
        except Exception as e:
            QMessageBox.warning(self, "Error", f"Failed to save product: {str(e)}")
