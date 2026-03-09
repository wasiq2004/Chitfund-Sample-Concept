import { getDb } from '../config/db.js';

export const categoryModel = {
    // Create a new category
    create: async (categoryData) => {
        const { name, total_chit_amount, duration_type, duration_value, monthly_due_amount } = categoryData;

        // Validation
        if (total_chit_amount > 10000000) {
            throw new Error('Total chit amount cannot exceed 1 crore');
        }

        if (monthly_due_amount > total_chit_amount) {
            throw new Error('Monthly due amount cannot exceed total chit amount');
        }

        const db = getDb();
        const [result] = await db.query(
            `INSERT INTO categories (name, total_chit_amount, duration_type, duration_value, monthly_due_amount) 
       VALUES (?, ?, ?, ?, ?)`,
            [name, total_chit_amount, duration_type, duration_value, monthly_due_amount]
        );

        return result.insertId;
    },

    // Get all categories
    findAll: async () => {
        const db = getDb();
        const [rows] = await db.query('SELECT * FROM categories ORDER BY created_at DESC');
        return rows;
    },

    // Get category by ID
    findById: async (id) => {
        const db = getDb();
        const [rows] = await db.query('SELECT * FROM categories WHERE id = ?', [id]);
        return rows[0];
    },

    // Get category with user count
    findByIdWithStats: async (id) => {
        const db = getDb();
        const [rows] = await db.query(
            `SELECT c.*, 
              COUNT(DISTINCT u.id) as total_users,
              COUNT(DISTINCT CASE WHEN u.payment_status = 'paid' THEN u.id END) as paid_users,
              COUNT(DISTINCT CASE WHEN u.payment_status = 'unpaid' THEN u.id END) as unpaid_users
       FROM categories c
       LEFT JOIN users u ON c.id = u.category_id
       WHERE c.id = ?
       GROUP BY c.id`,
            [id]
        );
        return rows[0];
    },

    // Delete category
    delete: async (id) => {
        const db = getDb();
        const [result] = await db.query('DELETE FROM categories WHERE id = ?', [id]);
        return result.affectedRows > 0;
    }
};
