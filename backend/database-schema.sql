-- ============================================================
-- PrecisionAuto Care Microservices Platform (PS024)
-- Database Initialization & Schema Script for MySQL
-- ============================================================

CREATE DATABASE IF NOT EXISTS precision_auto_db;
USE precision_auto_db;

-- ------------------------------------------------------------
-- 1. USERS TABLE (Auth Service)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    role VARCHAR(50) NOT NULL DEFAULT 'CUSTOMER',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ------------------------------------------------------------
-- 2. VEHICLES TABLE (Booking Service)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS vehicles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    customer_id BIGINT NOT NULL,
    registration_number VARCHAR(100) NOT NULL UNIQUE,
    make VARCHAR(100) NOT NULL,
    model VARCHAR(100) NOT NULL,
    year INT NOT NULL,
    fuel_type VARCHAR(50),
    mileage INT,
    vin VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_vehicle_customer (customer_id)
);

-- ------------------------------------------------------------
-- 3. APPOINTMENTS TABLE (Booking Service)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS appointments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    customer_id BIGINT NOT NULL,
    vehicle_id BIGINT NOT NULL,
    service_type VARCHAR(150) NOT NULL,
    service_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    service_bay VARCHAR(100) NOT NULL,
    technician_id BIGINT,
    status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_appt_date (service_date),
    INDEX idx_appt_bay (service_bay),
    INDEX idx_appt_tech (technician_id),
    INDEX idx_appt_customer (customer_id)
);

-- ------------------------------------------------------------
-- 4. SERVICE RECORDS TABLE (Record Service)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS service_records (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    vehicle_id BIGINT NOT NULL,
    appointment_id BIGINT,
    technician_id BIGINT,
    service_date DATE NOT NULL,
    mileage INT,
    service_type VARCHAR(150) NOT NULL,
    description TEXT,
    parts_used TEXT,
    labor_hours DOUBLE,
    technician_notes TEXT,
    status VARCHAR(50) DEFAULT 'COMPLETED',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_sr_vehicle (vehicle_id),
    INDEX idx_sr_appointment (appointment_id)
);

-- ------------------------------------------------------------
-- 5. INVOICES TABLE (Billing Service)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS invoices (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    invoice_number VARCHAR(100) NOT NULL UNIQUE,
    customer_id BIGINT NOT NULL,
    vehicle_id BIGINT,
    appointment_id BIGINT,
    service_record_id BIGINT,
    invoice_date DATE NOT NULL,
    labor_cost DOUBLE DEFAULT 0.0,
    parts_cost DOUBLE DEFAULT 0.0,
    service_charge DOUBLE DEFAULT 0.0,
    tax DOUBLE DEFAULT 0.0,
    discount DOUBLE DEFAULT 0.0,
    total_amount DOUBLE NOT NULL DEFAULT 0.0,
    payment_status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_inv_num (invoice_number),
    INDEX idx_inv_cust (customer_id),
    INDEX idx_inv_appt (appointment_id)
);

-- ------------------------------------------------------------
-- 6. PAYMENT RECEIPTS TABLE (Payment / Billing Service)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS payment_receipts (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    receipt_number VARCHAR(100) NOT NULL UNIQUE,
    transaction_id VARCHAR(100) NOT NULL UNIQUE,
    invoice_id BIGINT NOT NULL,
    invoice_number VARCHAR(100),
    customer_id BIGINT NOT NULL,
    amount DOUBLE NOT NULL DEFAULT 0.0,
    payment_method VARCHAR(50) NOT NULL,
    payment_status VARCHAR(50) NOT NULL DEFAULT 'SUCCESS',
    payment_date DATETIME NOT NULL,
    payer_name VARCHAR(255),
    payer_email VARCHAR(255),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_rcpt_num (receipt_number),
    INDEX idx_rcpt_txn (transaction_id),
    INDEX idx_rcpt_inv (invoice_id),
    INDEX idx_rcpt_cust (customer_id),
    INDEX idx_rcpt_status (payment_status),
    INDEX idx_rcpt_date (payment_date)
);

-- ------------------------------------------------------------
-- SAMPLE DEMO DATA FOR INITIAL TESTING
-- ------------------------------------------------------------
-- Default Password for all demo accounts: 'password123' (BCrypt hashed)
INSERT INTO users (name, email, password, phone, role)
VALUES 
('Admin Manager', 'admin@precisionauto.com', '$2a$10$iZ1A.ggae15UeSK0CqbGlOZxDMqB3olkVudvSQmC1K3AVyzQTlQ9i', '9998887770', 'ADMIN'),
('Alex Technician', 'tech@precisionauto.com', '$2a$10$iZ1A.ggae15UeSK0CqbGlOZxDMqB3olkVudvSQmC1K3AVyzQTlQ9i', '9998887771', 'TECHNICIAN'),
('John Customer', 'customer@precisionauto.com', '$2a$10$iZ1A.ggae15UeSK0CqbGlOZxDMqB3olkVudvSQmC1K3AVyzQTlQ9i', '9998887772', 'CUSTOMER')
ON DUPLICATE KEY UPDATE password=VALUES(password), role=VALUES(role), name=VALUES(name);

INSERT INTO vehicles (customer_id, registration_number, make, model, year, fuel_type, mileage, vin)
VALUES 
(3, 'KA-01-AB-1234', 'Toyota', 'Camry', 2022, 'Hybrid', 25000, 'VIN1234567890ABC')
ON DUPLICATE KEY UPDATE registration_number=registration_number;
