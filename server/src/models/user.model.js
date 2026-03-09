import { getDb } from '../config/db.js';

export const userModel = {
    // Create a new user
    create: async (userData) => {
        const { full_name, mobile, email, address, category_id, enrollment_date, payment_status } = userData;

        const db = getDb();
        try {
            const [result] = await db.query(
                `INSERT INTO users (full_name, mobile, email, address, category_id, enrollment_date, payment_status) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [full_name, mobile, email, address, category_id, enrollment_date, payment_status || 'unpaid']
            );

            console.log('✅ User created with ID:', result.insertId);

            if (result.insertId === 0 || result.affectedRows === 0) {
                throw new Error('User creation failed - no rows affected');
            }

            return result.insertId;
        } catch (error) {
            console.error('❌ Error creating user:', error.message);
            throw error;
        }
    },

    // Get all users with optional search and sort
    findAll: async (options = {}) => {
        const { search = '', sortBy = 'created_at', order = 'DESC', categoryId = null } = options;

        const db = getDb();
        let query = `
            SELECT u.*, c.name as category_name 
            FROM users u 
            LEFT JOIN categories c ON u.category_id = c.id 
            WHERE 1=1
        `;
        const params = [];

        // Add category filter
        if (categoryId) {
            query += ' AND u.category_id = ?';
            params.push(categoryId);
        }

        // Add search filter
        if (search && search.trim() !== '') {
            query += ' AND (u.full_name LIKE ? OR u.mobile LIKE ? OR u.email LIKE ?)';
            const searchTerm = `%${search}%`;
            params.push(searchTerm, searchTerm, searchTerm);
        }

        // Add sorting
        const validSortFields = ['full_name', 'enrollment_date', 'payment_status', 'created_at'];
        const validOrders = ['ASC', 'DESC'];

        const sortField = validSortFields.includes(sortBy) ? sortBy : 'created_at';
        const sortOrder = validOrders.includes(order.toUpperCase()) ? order.toUpperCase() : 'DESC';

        query += ` ORDER BY u.${sortField} ${sortOrder}`;

        try {
            const [rows] = await db.query(query, params);
            console.log(`✅ Found ${rows.length} users`);
            return rows;
        } catch (error) {
            console.error('❌ Error finding users:', error.message);
            throw error;
        }
    },

    // Get user by ID
    findById: async (id) => {
        const db = getDb();
        try {
            const [rows] = await db.query(
                `SELECT u.*, c.name as category_name 
       FROM users u 
       LEFT JOIN categories c ON u.category_id = c.id 
       WHERE u.id = ?`,
                [id]
            );
            return rows[0];
        } catch (error) {
            console.error('❌ Error finding user by ID:', error.message);
            throw error;
        }
    },

    // Get users by category with search and sort
    findByCategory: async (categoryId, options = {}) => {
        const { search = '', sortBy = 'created_at', order = 'DESC' } = options;

        const db = getDb();
        let query = `
            SELECT u.*, c.name as category_name 
            FROM users u 
            LEFT JOIN categories c ON u.category_id = c.id 
            WHERE u.category_id = ?
        `;
        const params = [categoryId];

        // Add search filter
        if (search && search.trim() !== '') {
            query += ' AND (u.full_name LIKE ? OR u.mobile LIKE ? OR u.email LIKE ?)';
            const searchTerm = `%${search}%`;
            params.push(searchTerm, searchTerm, searchTerm);
        }

        // Add sorting
        const validSortFields = ['full_name', 'enrollment_date', 'payment_status', 'created_at'];
        const validOrders = ['ASC', 'DESC'];

        const sortField = validSortFields.includes(sortBy) ? sortBy : 'created_at';
        const sortOrder = validOrders.includes(order.toUpperCase()) ? order.toUpperCase() : 'DESC';

        query += ` ORDER BY u.${sortField} ${sortOrder}`;

        try {
            const [rows] = await db.query(query, params);
            console.log(`✅ Found ${rows.length} users in category ${categoryId}`);
            return rows;
        } catch (error) {
            console.error('❌ Error finding users by category:', error.message);
            throw error;
        }
    },

    // Update user payment status and return updated user
    updatePaymentStatus: async (id, status) => {
        const db = getDb();
        try {
            const [result] = await db.query(
                'UPDATE users SET payment_status = ? WHERE id = ?',
                [status, id]
            );

            console.log(`✅ Payment status update - Affected rows: ${result.affectedRows}`);

            if (result.affectedRows === 0) {
                console.warn('⚠️ No user found with ID:', id);
                return null;
            }

            // Fetch and return the updated user
            const updatedUser = await userModel.findById(id);
            return updatedUser;
        } catch (error) {
            console.error('❌ Error updating payment status:', error.message);
            throw error;
        }
    },

    // Get users by payment status
    findByPaymentStatus: async (status) => {
        const db = getDb();
        try {
            const [rows] = await db.query(
                `SELECT u.*, c.name as category_name 
       FROM users u 
       LEFT JOIN categories c ON u.category_id = c.id 
       WHERE u.payment_status = ? 
       ORDER BY u.created_at DESC`,
                [status]
            );
            console.log(`✅ Found ${rows.length} ${status} users`);
            return rows;
        } catch (error) {
            console.error('❌ Error finding users by payment status:', error.message);
            throw error;
        }
    },

    // Get unpaid users by category (for WhatsApp campaigns)
    findUnpaidByCategory: async (categoryId) => {
        const db = getDb();
        try {
            const [rows] = await db.query(
                `SELECT u.*, c.name as category_name 
       FROM users u 
       LEFT JOIN categories c ON u.category_id = c.id 
       WHERE u.category_id = ? AND u.payment_status = 'unpaid'
       ORDER BY u.created_at DESC`,
                [categoryId]
            );
            console.log(`✅ Found ${rows.length} unpaid users in category ${categoryId}`);
            return rows;
        } catch (error) {
            console.error('❌ Error finding unpaid users:', error.message);
            throw error;
        }
    },

    // Get all unpaid users (for dashboard)
    findAllUnpaid: async () => {
        const db = getDb();
        try {
            const [rows] = await db.query(
                `SELECT u.*, c.name as category_name 
       FROM users u 
       LEFT JOIN categories c ON u.category_id = c.id 
       WHERE u.payment_status = 'unpaid'
       ORDER BY u.created_at DESC`
            );
            console.log(`✅ Found ${rows.length} total unpaid users`);
            return rows;
        } catch (error) {
            console.error('❌ Error finding all unpaid users:', error.message);
            throw error;
        }
    }
};

