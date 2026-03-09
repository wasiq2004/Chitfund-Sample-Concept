import express from 'express';
import { dashboardController } from '../controllers/dashboard.controller.js';

const router = express.Router();

// GET /api/dashboard/stats - Get comprehensive dashboard statistics
router.get('/stats', dashboardController.getDashboardStats);

// GET /api/dashboard/category-breakdown - Get category-wise breakdown
router.get('/category-breakdown', dashboardController.getCategoryBreakdown);

export default router;
