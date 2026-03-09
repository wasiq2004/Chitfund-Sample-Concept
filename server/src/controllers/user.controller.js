import { userModel } from '../models/user.model.js';

export const userController = {
    // Create a new user
    createUser: async (req, res, next) => {
        try {
            const { full_name, mobile, email, address, category_id, enrollment_date, payment_status } = req.body;

            // Validation
            if (!full_name || !mobile || !category_id || !enrollment_date) {
                return res.status(400).json({
                    success: false,
                    message: 'Full name, mobile, category ID, and enrollment date are required'
                });
            }

            const userId = await userModel.create({
                full_name,
                mobile,
                email,
                address,
                category_id: parseInt(category_id),
                enrollment_date,
                payment_status: payment_status || 'unpaid'
            });

            res.status(201).json({
                success: true,
                message: 'User created successfully',
                data: {
                    id: userId,
                    full_name,
                    mobile,
                    email,
                    address,
                    category_id,
                    enrollment_date,
                    payment_status: payment_status || 'unpaid'
                }
            });
        } catch (error) {
            next(error);
        }
    },

    // Get all users
    getAllUsers: async (req, res, next) => {
        try {
            const { search, sortBy, order, categoryId } = req.query;

            const users = await userModel.findAll({
                search,
                sortBy,
                order,
                categoryId
            });

            res.status(200).json({
                success: true,
                count: users.length,
                data: users
            });
        } catch (error) {
            next(error);
        }
    },

    // Get user by ID
    getUserById: async (req, res, next) => {
        try {
            const { id } = req.params;

            const user = await userModel.findById(id);

            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found'
                });
            }

            res.status(200).json({
                success: true,
                data: user
            });
        } catch (error) {
            next(error);
        }
    },

    // Get users by category
    getUsersByCategory: async (req, res, next) => {
        try {
            const { categoryId } = req.params;
            const { search, sortBy, order } = req.query;

            const users = await userModel.findByCategory(categoryId, {
                search,
                sortBy,
                order
            });

            res.status(200).json({
                success: true,
                count: users.length,
                data: users
            });
        } catch (error) {
            next(error);
        }
    },

    // Update user payment status
    updatePaymentStatus: async (req, res, next) => {
        try {
            const { id } = req.params;
            const { payment_status } = req.body;

            if (!['paid', 'unpaid'].includes(payment_status)) {
                return res.status(400).json({
                    success: false,
                    message: 'Payment status must be either "paid" or "unpaid"'
                });
            }

            const updatedUser = await userModel.updatePaymentStatus(id, payment_status);

            if (!updatedUser) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found or update failed'
                });
            }

            res.status(200).json({
                success: true,
                message: 'Payment status updated successfully',
                data: updatedUser
            });
        } catch (error) {
            next(error);
        }
    }
};
