import mysql from 'mysql2/promise';
import { config } from './env.js';

let pool;

export const initializeDatabase = async () => {
  try {
    pool = mysql.createPool({
      host: config.db.host,
      user: config.db.user,
      password: config.db.password,
      database: config.db.database,
      port: config.db.port,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });

    // Test connection
    const connection = await pool.getConnection();
    console.log('✅ Database connected successfully');
    connection.release();

    // Create tables if they don't exist
    await createTables();

    return pool;
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    throw error;
  }
};

const createTables = async () => {
  const connection = await pool.getConnection();

  try {
    // Categories table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS categories (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        total_chit_amount DECIMAL(15, 2) NOT NULL,
        duration_type ENUM('days', 'months') NOT NULL,
        duration_value INT NOT NULL,
        monthly_due_amount DECIMAL(15, 2) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT chk_total_amount CHECK (total_chit_amount <= 10000000),
        CONSTRAINT chk_monthly_due CHECK (monthly_due_amount <= total_chit_amount)
      )
    `);

    // Users table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        full_name VARCHAR(255) NOT NULL,
        mobile VARCHAR(15) NOT NULL,
        email VARCHAR(255),
        address TEXT,
        category_id INT,
        enrollment_date DATE NOT NULL,
        payment_status ENUM('paid', 'unpaid') DEFAULT 'unpaid',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
        INDEX idx_category (category_id),
        INDEX idx_payment_status (payment_status)
      )
    `);

    // Payments table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS payments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        category_id INT NOT NULL,
        amount DECIMAL(15, 2) NOT NULL,
        status ENUM('paid', 'unpaid') DEFAULT 'unpaid',
        due_date DATE NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE,
        INDEX idx_user (user_id),
        INDEX idx_status (status),
        INDEX idx_due_date (due_date)
      )
    `);

    // WhatsApp campaigns table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS whatsapp_campaigns (
        id INT AUTO_INCREMENT PRIMARY KEY,
        category_id INT,
        template_name VARCHAR(255) NOT NULL,
        message_content TEXT NOT NULL,
        recipients_count INT DEFAULT 0,
        status ENUM('sent', 'failed') DEFAULT 'sent',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
        INDEX idx_category (category_id),
        INDEX idx_status (status)
      )
    `);

    console.log('✅ Database tables created/verified successfully');
  } catch (error) {
    console.error('❌ Error creating tables:', error.message);
    throw error;
  } finally {
    connection.release();
  }
};

export const getDb = () => {
  if (!pool) {
    throw new Error('Database not initialized. Call initializeDatabase first.');
  }
  return pool;
};

// Execute method with logging for debugging
export const execute = async (query, params = []) => {
  try {
    const db = getDb();
    console.log('🔍 Executing SQL:', query.substring(0, 100) + '...');
    console.log('📊 Parameters:', params);

    const [result] = await db.query(query, params);

    // Log affected rows or insert ID
    if (result.affectedRows !== undefined) {
      console.log('✅ Affected rows:', result.affectedRows);
    }
    if (result.insertId) {
      console.log('✅ Insert ID:', result.insertId);
    }

    return [result];
  } catch (error) {
    console.error('❌ SQL Error:', error.message);
    console.error('❌ Query:', query);
    console.error('❌ Params:', params);
    throw error;
  }
};
