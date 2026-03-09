import { categoryModel } from '../models/category.model.js';

export const categoryController = {
    // Create a new category/chit plan
    createCategory: async (req, res, next) => {
        try {
            const { name, total_chit_amount, duration_type, duration_value, monthly_due_amount } = req.body;

            // Validation
            if (!name || !total_chit_amount || !duration_type || !duration_value || !monthly_due_amount) {
                return res.status(400).json({
                    success: false,
                    message: 'All fields are required'
                });
            }

            if (!['days', 'months'].includes(duration_type)) {
                return res.status(400).json({
                    success: false,
                    message: 'Duration type must be either "days" or "months"'
                });
            }

            const categoryId = await categoryModel.create({
                name,
                total_chit_amount: parseFloat(total_chit_amount),
                duration_type,
                duration_value: parseInt(duration_value),
                monthly_due_amount: parseFloat(monthly_due_amount)
            });

            res.status(201).json({
                success: true,
                message: 'Category created successfully',
                data: {
                    id: categoryId,
                    name,
                    total_chit_amount,
                    duration_type,
                    duration_value,
                    monthly_due_amount
                }
            });
        } catch (error) {
            next(error);
        }
    },

    // Get all categories
    getAllCategories: async (req, res, next) => {
        try {
            const categories = await categoryModel.findAll();

            res.status(200).json({
                success: true,
                count: categories.length,
                data: categories
            });
        } catch (error) {
            next(error);
        }
    },

    // Get category by ID
    getCategoryById: async (req, res, next) => {
        try {
            const { id } = req.params;

            const category = await categoryModel.findByIdWithStats(id);

            if (!category) {
                return res.status(404).json({
                    success: false,
                    message: 'Category not found'
                });
            }

            res.status(200).json({
                success: true,
                data: category
            });
        } catch (error) {
            next(error);
        }
    },

    // Delete category
    deleteCategory: async (req, res, next) => {
        try {
            const { id } = req.params;

            const deleted = await categoryModel.delete(id);

            if (!deleted) {
                return res.status(404).json({
                    success: false,
                    message: 'Category not found'
                });
            }

            res.status(200).json({
                success: true,
                message: 'Category deleted successfully'
            });
        } catch (error) {
            next(error);
        }
    }
};
