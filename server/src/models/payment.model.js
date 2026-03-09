import { getDb } from '../config/db.js';

export const paymentModel = {
    // Create a new payment record
    create: async (paymentData) => {
        const { user_id, category_id, amount, status, due_date } = paymentData;

        const db = getDb();
        const [result] = await db.query(
            `INSERT INTO payments (user_id, category_id, amount, status, due_date) 
       VALUES (?, ?, ?, ?, ?)`,
            [user_id, category_id, amount, status || 'unpaid', due_date]
        );

        return result.insertId;
    },

    // Get all payments
    findAll: async () => {
        const db = getDb();
        const [rows] = await db.query(
            `SELECT p.*, u.full_name as user_name, c.name as category_name 
       FROM payments p 
       LEFT JOIN users u ON p.user_id = u.id 
       LEFT JOIN categories c ON p.category_id = c.id 
       ORDER BY p.created_at DESC`
        );
        return rows;
    },

    // Get payment by ID
    findById: async (id) => {
        const db = getDb();
        const [rows] = await db.query(
            `SELECT p.*, u.full_name as user_name, c.name as category_name 
       FROM payments p 
       LEFT JOIN users u ON p.user_id = u.id 
       LEFT JOIN categories c ON p.category_id = c.id 
       WHERE p.id = ?`,
            [id]
        );
        return rows[0];
    },

    // Get payments by user
    findByUser: async (userId) => {
        const db = getDb();
        const [rows] = await db.query(
            `SELECT p.*, c.name as category_name 
       FROM payments p 
       LEFT JOIN categories c ON p.category_id = c.id 
       WHERE p.user_id = ? 
       ORDER BY p.due_date DESC`,
            [userId]
        );
        return rows;
    },

    // Get payments by category
    findByCategory: async (categoryId) => {
        const db = getDb();
        const [rows] = await db.query(
            `SELECT p.*, u.full_name as user_name 
       FROM payments p 
       LEFT JOIN users u ON p.user_id = u.id 
       WHERE p.category_id = ? 
       ORDER BY p.due_date DESC`,
            [categoryId]
        );
        return rows;
    },

    // Update payment status
    updateStatus: async (id, status) => {
        const db = getDb();
        const [result] = await db.query(
            'UPDATE payments SET status = ? WHERE id = ?',
            [status, id]
        );
        return result.affectedRows > 0;
    },

    // Get payment statistics
    getStats: async () => {
        const db = getDb();
        const [rows] = await db.query(
            `SELECT 
        COUNT(*) as total_payments,
        SUM(CASE WHEN status = 'paid' THEN amount ELSE 0 END) as total_collected,
        SUM(CASE WHEN status = 'unpaid' THEN amount ELSE 0 END) as total_outstanding,
        COUNT(CASE WHEN status = 'paid' THEN 1 END) as paid_count,
        COUNT(CASE WHEN status = 'unpaid' THEN 1 END) as unpaid_count
       FROM payments`
        );
        return rows[0];
    }
};
