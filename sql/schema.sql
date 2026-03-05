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

-- Insert sample data
INSERT INTO mahasiswa (nama, npm, kelas, jurusan) VALUES
('Ahmad Rizki', '202001001234', '3IA01', 'Teknik Informatika'),
('Siti Nurhaliza', '202001001235', '3IA01', 'Teknik Informatika'),
('Budi Santoso', '202001001236', '3SI01', 'Sistem Informasi'),
('Dewi Lestari', '202001001237', '3TI01', 'Teknik Industri'),
('Eko Prasetyo', '202001001238', '3IA02', 'Teknik Informatika');
