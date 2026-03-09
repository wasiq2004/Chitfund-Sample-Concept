-- Chit CRM Database Schema
-- This file is for reference only - tables are created automatically by the application

-- Create database
CREATE DATABASE IF NOT EXISTS chit_crm;
USE chit_crm;

-- Categories table (Chit Plans)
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
);

-- Users table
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
);

-- Payments table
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
);

-- WhatsApp campaigns table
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
);

-- Sample data for testing (optional)

-- Insert sample categories
INSERT INTO categories (name, total_chit_amount, duration_type, duration_value, monthly_due_amount) VALUES
('Gold Plan', 500000.00, 'months', 12, 42000.00),
('Silver Plan', 300000.00, 'months', 10, 30000.00),
('Platinum Plan', 1000000.00, 'months', 24, 42000.00);

-- Insert sample users
INSERT INTO users (full_name, mobile, email, address, category_id, enrollment_date, payment_status) VALUES
('John Doe', '9876543210', 'john@example.com', '123 Main St, City', 1, '2026-01-01', 'paid'),
('Jane Smith', '9876543211', 'jane@example.com', '456 Oak Ave, Town', 1, '2026-01-05', 'unpaid'),
('Bob Johnson', '9876543212', 'bob@example.com', '789 Pine Rd, Village', 2, '2026-01-10', 'paid');

-- Insert sample payments
INSERT INTO payments (user_id, category_id, amount, status, due_date) VALUES
(1, 1, 42000.00, 'paid', '2026-02-01'),
(2, 1, 42000.00, 'unpaid', '2026-02-05'),
(3, 2, 30000.00, 'paid', '2026-02-10');
