from sqlalchemy.orm import joinedload
from PyQt5.QtWidgets import (QWidget, QVBoxLayout, QPushButton, QTableWidget, 
                             QTableWidgetItem, QMessageBox, QDialog, QHBoxLayout)

from ui.add_order_dialog import AddOrderDialog
from ui.assign_driver_dialog import AssignDriverDialog  # <-- Import the new dialog
from database.session import SessionLocal
from database.models import Order, Address, OrderStatusHistory, OrderStatusEnum

class OrderTab(QWidget):
    def __init__(self, parent=None):
        super().__init__(parent)
        
        layout = QVBoxLayout(self)
        
        self.order_table = QTableWidget()
        self.order_table.setColumnCount(5)
        self.order_table.setHorizontalHeaderLabels(["ID", "Customer", "Delivery Address", "Current Status", "Assigned Driver"])
        self.order_table.setEditTriggers(QTableWidget.NoEditTriggers)
        self.order_table.setSelectionBehavior(QTableWidget.SelectRows) # Select whole rows
        
        # Connect selection change signal to a function
        self.order_table.itemSelectionChanged.connect(self.update_button_state)

        # --- Button Layout ---
        button_layout = QHBoxLayout()
        self.add_order_button = QPushButton("Add New Order")
        self.add_order_button.clicked.connect(self.show_add_order_dialog)
        
        self.assign_driver_button = QPushButton("Assign Driver to Selected Order")
        self.assign_driver_button.clicked.connect(self.show_assign_driver_dialog)
        self.assign_driver_button.setEnabled(False) # Disabled by default

        button_layout.addWidget(self.add_order_button)
        button_layout.addWidget(self.assign_driver_button)
        # ---------------------

        layout.addWidget(self.order_table)
        layout.addLayout(button_layout)
        
        self.load_orders()

    def update_button_state(self):
        """Enable the 'Assign' button only if a 'Pending' order is selected."""
        selected_items = self.order_table.selectedItems()
        is_pending = False
        if selected_items:
            # Column 3 is the status column
            status_item = self.order_table.item(selected_items[0].row(), 3)
            if status_item and status_item.text() == OrderStatusEnum.PENDING.value:
                is_pending = True
        
        self.assign_driver_button.setEnabled(is_pending)

    def show_assign_driver_dialog(self):
        """Handles the logic for assigning a driver to a selected order."""
        selected_items = self.order_table.selectedItems()
        if not selected_items:
            return

        # Get the ID from the first column of the selected row
        order_id = int(self.order_table.item(selected_items[0].row(), 0).text())
        
        dialog = AssignDriverDialog(self)
        if dialog.exec() == QDialog.Accepted:
            driver_id = dialog.get_selected_driver_id()
            if driver_id is None:
                QMessageBox.warning(self, "Selection Error", "No driver was selected.")
                return

            session = SessionLocal()
            try:
                # --- Begin Transaction ---
                # 1. Fetch the order we want to update
                order_to_update = session.query(Order).filter(Order.id == order_id).one()
                
                # 2. Update its driver_id
                order_to_update.driver_id = driver_id
                
                # 3. Create a new status history record to log the change
                new_status = OrderStatusHistory(
                    order_id=order_id,
                    status=OrderStatusEnum.ASSIGNED,
                    notes=f"Assigned to driver ID {driver_id}."
                )
                session.add(new_status)
                
                # 4. Commit the entire transaction
                session.commit()
                # --- End Transaction ---
                
                QMessageBox.information(self, "Success", "Driver assigned successfully.")
                self.load_orders() # Refresh the view
            except Exception as e:
                session.rollback()
                QMessageBox.critical(self, "Database Error", f"Could not assign driver: {e}")
            finally:
                session.close()

    # --- (The rest of the file is the same as before) ---

    def load_orders(self):
        """Loads order data from the DB, efficiently joining related tables."""
        self.order_table.setRowCount(0)
        session = SessionLocal()
        try:
            orders = session.query(Order).options(
                joinedload(Order.delivery_address),
                joinedload(Order.driver)
            ).order_by(Order.id.desc()).all()

            for order in orders:
                row_position = self.order_table.rowCount()
                self.order_table.insertRow(row_position)
                
                addr = order.delivery_address
                full_address = f"{addr.street_address}, {addr.city}, {addr.state}"
                driver_name = order.driver.name if order.driver else "N/A"
                status = order.current_status.value if order.current_status else "N/A"

                self.order_table.setItem(row_position, 0, QTableWidgetItem(str(order.id)))
                self.order_table.setItem(row_position, 1, QTableWidgetItem(order.customer_name))
                self.order_table.setItem(row_position, 2, QTableWidgetItem(full_address))
                self.order_table.setItem(row_position, 3, QTableWidgetItem(status))
                self.order_table.setItem(row_position, 4, QTableWidgetItem(driver_name))
        finally:
            session.close()
        self.update_button_state() # Ensure button state is correct after loading

    def show_add_order_dialog(self):
        """Handles the logic for creating an Order, its Address, and initial Status."""
        dialog = AddOrderDialog(self)
        if dialog.exec() == QDialog.Accepted:
            data = dialog.get_order_data()
            if not data["customer_name"] or not data["address"]["street_address"]:
                QMessageBox.warning(self, "Input Error", "Customer name and street are required.")
                return
            session = SessionLocal()
            try:
                new_address = Address(**data["address"])
                session.add(new_address)
                session.flush()
                new_order = Order(customer_name=data["customer_name"], address_id=new_address.id)
                session.add(new_order)
                session.flush()
                initial_status = OrderStatusHistory(order_id=new_order.id, status=OrderStatusEnum.PENDING, notes="Order created.")
                session.add(initial_status)
                session.commit()
                QMessageBox.information(self, "Success", "Order created successfully.")
                self.load_orders()
            except Exception as e:
                session.rollback()
                QMessageBox.critical(self, "Database Error", f"Could not create order: {e}")
            finally:
                session.close()
