import { Response } from 'express';
import Order from '../models/Order';
import Cart from '../models/Cart';
import Product from '../models/Product';
import { AuthRequest } from '../middleware/authMiddleware';

const TAX_RATE = 0.1; // 10% tax
const SHIPPING_COST = 99; // Fixed shipping cost

const createOrder = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const { shippingAddress } = req.body;

    // Get user's cart
    const cart = await Cart.findOne({ user: req.user.id }).populate('items.product');

    if (!cart || cart.items.length === 0) {
      res.status(400).json({ success: false, message: 'Cart is empty' });
      return;
    }

    // Prepare order items and check stock
    const orderItems = [];
    let subtotal = 0;

    for (const cartItem of cart.items) {
      const product = cartItem.product as any;

      // Check stock
      if (product.stock < cartItem.quantity) {
        res.status(400).json({
          success: false,
          message: `Insufficient stock for ${product.title}`
        });
        return;
      }

      const itemPrice = product.price - (product.price * (product.discount || 0)) / 100;
      const itemTotal = itemPrice * cartItem.quantity;

      orderItems.push({
        product: product._id,
        quantity: cartItem.quantity,
        price: itemPrice,
        title: product.title,
        image: product.images[0]
      });

      subtotal += itemTotal;
    }

    // Calculate tax and total
    const tax = Math.round(subtotal * TAX_RATE);
    const total = subtotal + tax + SHIPPING_COST;

    // Create order
    const order = new Order({
      user: req.user.id,
      items: orderItems,
      subtotal,
      tax,
      shipping: SHIPPING_COST,
      total,
      shippingAddress,
      paymentStatus: 'completed',
      orderStatus: 'pending'
    });

    await order.save();

    // Update product stock
    for (const cartItem of cart.items) {
      await Product.findByIdAndUpdate(
        cartItem.product,
        { $inc: { stock: -cartItem.quantity } }
      );
    }

    // Clear cart
    cart.items = [];
    await cart.save();

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      order
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getOrders = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const orders = await Order.find({ user: req.user.id }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      orders
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getOrderById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const { id } = req.params;

    const order = await Order.findById(id);

    if (!order) {
      res.status(404).json({ success: false, message: 'Order not found' });
      return;
    }

    // Check if order belongs to user (unless admin)
    if (req.user.role !== 'admin' && order.user.toString() !== req.user.id) {
      res.status(403).json({ success: false, message: 'Forbidden' });
      return;
    }

    res.status(200).json({
      success: true,
      order
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateOrderStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const { id } = req.params;
    const { orderStatus, paymentStatus } = req.body;

    const validOrderStatus = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
    const validPaymentStatus = ['pending', 'completed', 'failed'];

    if (orderStatus && !validOrderStatus.includes(orderStatus)) {
      res.status(400).json({ success: false, message: 'Invalid order status' });
      return;
    }

    if (paymentStatus && !validPaymentStatus.includes(paymentStatus)) {
      res.status(400).json({ success: false, message: 'Invalid payment status' });
      return;
    }

    const updateData: any = {};
    if (orderStatus) updateData.orderStatus = orderStatus;
    if (paymentStatus) updateData.paymentStatus = paymentStatus;

    const order = await Order.findByIdAndUpdate(id, updateData, { new: true });

    if (!order) {
      res.status(404).json({ success: false, message: 'Order not found' });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Order updated successfully',
      order
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getAllOrders = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 }).limit(100);

    const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
    const totalOrders = orders.length;
    const pendingOrders = orders.filter((o) => o.orderStatus === 'pending').length;

    res.status(200).json({
      success: true,
      orders,
      stats: {
        totalOrders,
        totalRevenue,
        pendingOrders
      }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export { createOrder, getOrders, getOrderById, updateOrderStatus, getAllOrders };
