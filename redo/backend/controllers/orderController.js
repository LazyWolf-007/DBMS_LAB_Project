const Order = require('../models/orderModel');
const Product = require('../models/productModel');

const addOrderItems = async (req, res) => {
  const { orderItems, totalPrice, shippingAddress } = req.body;

  if (orderItems && orderItems.length === 0) {
    return res.status(400).json({ message: 'No order items' });
  } else {
    const order = new Order({
      orderItems: orderItems.map((item) => ({
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        product: item._id,
        brand: item.brand,
        type: item.type,
      })),
      user: req.user._id,
      shippingAddress: shippingAddress,
      totalPrice,
      status: 'Processing',
    });

    const createdOrder = await order.save();

    for (const item of order.orderItems) {
      const product = await Product.findById(item.product);
      if (product) {
        product.stock_quantity = product.stock_quantity - item.quantity;
        await product.save();
      }
    }

    res.status(201).json(createdOrder);
  }
};

const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find({}).populate('user', 'id name');
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (order) {
      const oldStatus = order.status;
      const newStatus = req.body.status;

      if (oldStatus !== newStatus) {
        order.status = newStatus;

        // Add stock back if an order is canceled
        if (newStatus === 'Canceled' && oldStatus !== 'Canceled') {
          for (const item of order.orderItems) {
            const product = await Product.findById(item.product);
            if (product) {
              product.stock_quantity = product.stock_quantity + item.quantity;
              await product.save();
            }
          }
        } 
        // Deduct stock again if a canceled order is reinstated
        else if (oldStatus === 'Canceled' && newStatus !== 'Canceled') {
          for (const item of order.orderItems) {
            const product = await Product.findById(item.product);
            if (product) {
              product.stock_quantity = product.stock_quantity - item.quantity;
              await product.save();
            }
          }
        }
      }

      const updatedOrder = await order.save();
      res.json(updatedOrder);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user._id });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

const deleteOrder = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);

        if (order) {
            // Restore stock only if the order was not already canceled
            if (order.status !== 'Canceled') {
                for (const item of order.orderItems) {
                    const product = await Product.findById(item.product);
                    if (product) {
                        product.stock_quantity = product.stock_quantity + item.quantity;
                        await product.save();
                    }
                }
            }

            await order.deleteOne();
            res.json({ message: 'Order removed' });
        } else {
            res.status(404).json({ message: 'Order not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = { 
    addOrderItems, 
    getAllOrders, 
    updateOrderStatus, 
    getMyOrders,
    deleteOrder 
};

