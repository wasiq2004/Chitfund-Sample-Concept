import express from 'express';
import { userController } from '../controllers/user.controller.js';

const router = express.Router();

// POST /api/users - Create new user
router.post('/', userController.createUser);

// GET /api/users - Get all users
router.get('/', userController.getAllUsers);

// GET /api/users/:id - Get user by ID
router.get('/:id', userController.getUserById);

// GET /api/users/category/:categoryId - Get users by category
router.get('/category/:categoryId', userController.getUsersByCategory);

// PATCH /api/users/:id/payment-status - Update payment status
router.patch('/:id/payment-status', userController.updatePaymentStatus);

export default router;
