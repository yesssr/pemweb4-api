-- Database schema for backend_api
-- Create database if it doesn't exist
CREATE DATABASE IF NOT EXISTS backend_api_db;
USE backend_api_db;

-- Mahasiswa table
CREATE TABLE IF NOT EXISTS mahasiswa (
    id INT(11) AUTO_INCREMENT PRIMARY KEY,
    nama VARCHAR(100) NOT NULL,
    npm VARCHAR(12) NOT NULL,
    kelas VARCHAR(20) NOT NULL,
    jurusan VARCHAR(50) NOT NULL,
    INDEX idx_npm (npm),
    INDEX idx_nama (nama),
    INDEX idx_kelas (kelas),
    INDEX idx_jurusan (jurusan)
);

-- Products table (example)
CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT NULL,
    price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    stock_quantity INT NOT NULL DEFAULT 0,
    category_id INT NULL,
    sku VARCHAR(100) UNIQUE NULL,
    status ENUM('active', 'inactive', 'out_of_stock') DEFAULT 'active',
    image_url VARCHAR(500) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_name (name),
    INDEX idx_status (status),
    INDEX idx_price (price),
    INDEX idx_sku (sku)
);

-- Categories table (example)
CREATE TABLE IF NOT EXISTS categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT NULL,
    parent_id INT NULL,
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (parent_id) REFERENCES categories(id) ON DELETE SET NULL,
    INDEX idx_name (name),
    INDEX idx_status (status)
);

-- Add foreign key constraint for products
ALTER TABLE products
ADD CONSTRAINT fk_products_category
FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL;

-- Orders table (example)
CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    order_number VARCHAR(50) UNIQUE NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    status ENUM('pending', 'processing', 'shipped', 'delivered', 'cancelled') DEFAULT 'pending',
    payment_status ENUM('pending', 'paid', 'failed', 'refunded') DEFAULT 'pending',
    shipping_address TEXT NULL,
    notes TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_status (status),
    INDEX idx_order_number (order_number),
    INDEX idx_created_at (created_at)
);

-- Order items table (example)
CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    unit_price DECIMAL(10, 2) NOT NULL,
    total_price DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    INDEX idx_order_id (order_id),
    INDEX idx_product_id (product_id)
);

-- Insert sample data
INSERT INTO mahasiswa (nama, npm, kelas, jurusan) VALUES
('Ahmad Rizki', '202001001234', '3IA01', 'Teknik Informatika'),
('Siti Nurhaliza', '202001001235', '3IA01', 'Teknik Informatika'),
('Budi Santoso', '202001001236', '3SI01', 'Sistem Informasi'),
('Dewi Lestari', '202001001237', '3TI01', 'Teknik Industri'),
('Eko Prasetyo', '202001001238', '3IA02', 'Teknik Informatika');

INSERT INTO categories (name, description) VALUES
('Electronics', 'Electronic devices and accessories'),
('Clothing', 'Fashion and apparel'),
('Books', 'Books and literature'),
('Home & Garden', 'Home improvement and gardening supplies');

INSERT INTO products (name, description, price, stock_quantity, category_id, sku) VALUES
('Smartphone XYZ', 'Latest smartphone with advanced features', 699.99, 50, 1, 'PHONE-XYZ-001'),
('Laptop ABC', 'High-performance laptop for professionals', 1299.99, 25, 1, 'LAPTOP-ABC-001'),
('Cotton T-Shirt', 'Comfortable cotton t-shirt', 19.99, 100, 2, 'TSHIRT-COT-001'),
('Programming Book', 'Learn programming fundamentals', 39.99, 75, 3, 'BOOK-PROG-001');
