import express from 'express';
import { categoryController } from '../controllers/category.controller.js';

const router = express.Router();

// POST /api/categories - Create new category
router.post('/', categoryController.createCategory);

// GET /api/categories - Get all categories
router.get('/', categoryController.getAllCategories);

// GET /api/categories/:id - Get category by ID
router.get('/:id', categoryController.getCategoryById);

// DELETE /api/categories/:id - Delete category
router.delete('/:id', categoryController.deleteCategory);

export default router;
