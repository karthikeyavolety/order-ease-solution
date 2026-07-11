import { Router } from 'express';
import {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
  getAllOrders
} from '../controllers/orderController';
import { authMiddleware, adminMiddleware } from '../middleware/authMiddleware';
import { orderValidation } from '../middleware/validationMiddleware';

const router = Router();

router.post('/', authMiddleware, orderValidation, createOrder);
router.get('/', authMiddleware, getOrders);
router.get('/admin/all', authMiddleware, adminMiddleware, getAllOrders);
router.get('/:id', authMiddleware, getOrderById);
router.put('/:id', authMiddleware, adminMiddleware, updateOrderStatus);

export default router;
