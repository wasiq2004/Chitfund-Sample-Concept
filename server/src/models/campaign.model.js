import { getDb } from '../config/db.js';

export const campaignModel = {
    // Create a new campaign record
    create: async (campaignData) => {
        const { category_id, template_name, message_content, recipients_count, status } = campaignData;

        const db = getDb();
        const [result] = await db.query(
            `INSERT INTO whatsapp_campaigns (category_id, template_name, message_content, recipients_count, status) 
       VALUES (?, ?, ?, ?, ?)`,
            [category_id, template_name, message_content, recipients_count, status || 'sent']
        );

        return result.insertId;
    },

    // Get all campaigns
    findAll: async () => {
        const db = getDb();
        const [rows] = await db.query(
            `SELECT wc.*, c.name as category_name 
       FROM whatsapp_campaigns wc 
       LEFT JOIN categories c ON wc.category_id = c.id 
       ORDER BY wc.created_at DESC`
        );
        return rows;
    },

    // Get campaign by ID
    findById: async (id) => {
        const db = getDb();
        const [rows] = await db.query(
            `SELECT wc.*, c.name as category_name 
       FROM whatsapp_campaigns wc 
       LEFT JOIN categories c ON wc.category_id = c.id 
       WHERE wc.id = ?`,
            [id]
        );
        return rows[0];
    },

    // Get campaigns by category
    findByCategory: async (categoryId) => {
        const db = getDb();
        const [rows] = await db.query(
            `SELECT wc.*, c.name as category_name 
       FROM whatsapp_campaigns wc 
       LEFT JOIN categories c ON wc.category_id = c.id 
       WHERE wc.category_id = ? 
       ORDER BY wc.created_at DESC`,
            [categoryId]
        );
        return rows;
    },

    // Get campaign statistics
    getStats: async () => {
        const db = getDb();
        const [rows] = await db.query(
            `SELECT 
        COUNT(*) as total_campaigns,
        SUM(recipients_count) as total_messages_sent,
        COUNT(CASE WHEN status = 'sent' THEN 1 END) as successful_campaigns,
        COUNT(CASE WHEN status = 'failed' THEN 1 END) as failed_campaigns
       FROM whatsapp_campaigns`
        );
        return rows[0];
    }
};
