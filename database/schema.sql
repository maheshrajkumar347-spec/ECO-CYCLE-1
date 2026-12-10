-- =====================================================================
-- ECOCYCLE - DATABASE SCHEMA (MySQL 8.x)
-- SIH26229: Bringing the Informal Collector into the Formal Recycling Chain
-- =====================================================================

CREATE DATABASE IF NOT EXISTS ecocycle_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE ecocycle_db;

-- ---------------------------------------------------------------------
-- 1. ROLES & USERS
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS roles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE, -- 'citizen', 'collector', 'recycler', 'government', 'super_admin'
    description VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    role_id INT NOT NULL,
    email VARCHAR(150) UNIQUE,
    phone VARCHAR(20) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(120) NOT NULL,
    avatar_url VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE RESTRICT,
    INDEX idx_user_phone (phone),
    INDEX idx_user_email (email)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 2. ROLE PROFILES
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS citizens (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    address_line TEXT,
    city VARCHAR(100) DEFAULT 'Mumbai',
    ward VARCHAR(50) DEFAULT 'Ward-G/North',
    pincode VARCHAR(10),
    latitude DECIMAL(10, 7),
    longitude DECIMAL(10, 7),
    total_recycled_kg DECIMAL(10, 2) DEFAULT 0.00,
    carbon_saved_kg DECIMAL(10, 2) DEFAULT 0.00,
    eco_points INT DEFAULT 0,
    tier VARCHAR(20) DEFAULT 'Bronze', -- 'Bronze', 'Silver', 'Gold', 'Diamond'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS collectors (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    aadhaar_number VARCHAR(20),
    driving_license VARCHAR(50),
    vehicle_type VARCHAR(50) DEFAULT 'Three Wheeler (Tempo)', -- 'Cart', 'Two Wheeler', 'Three Wheeler (Tempo)', 'Mini Truck'
    vehicle_number VARCHAR(30),
    operating_ward VARCHAR(50) DEFAULT 'Ward-G/North',
    operating_city VARCHAR(100) DEFAULT 'Mumbai',
    bank_account_number VARCHAR(50),
    bank_ifsc VARCHAR(20),
    upi_id VARCHAR(100),
    kyc_document_url VARCHAR(255),
    kyc_status VARCHAR(30) DEFAULT 'pending', -- 'pending', 'approved', 'rejected'
    kyc_approved_at TIMESTAMP NULL,
    is_online BOOLEAN DEFAULT FALSE,
    current_latitude DECIMAL(10, 7),
    current_longitude DECIMAL(10, 7),
    rating DECIMAL(3, 2) DEFAULT 5.00,
    total_trips INT DEFAULT 0,
    total_weight_collected_kg DECIMAL(10, 2) DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_collector_status (kyc_status, is_online)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS recyclers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    company_name VARCHAR(200) NOT NULL,
    gstin VARCHAR(30) NOT NULL,
    factory_address TEXT NOT NULL,
    city VARCHAR(100) DEFAULT 'Mumbai',
    industrial_license_no VARCHAR(100),
    license_document_url VARCHAR(255),
    is_authorized BOOLEAN DEFAULT TRUE,
    total_processed_tonnes DECIMAL(10, 2) DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS government_admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    department VARCHAR(100) DEFAULT 'Solid Waste Management',
    designation VARCHAR(100) DEFAULT 'Ward Officer',
    jurisdiction_city VARCHAR(100) DEFAULT 'Mumbai',
    jurisdiction_ward VARCHAR(50) DEFAULT 'All Wards',
    badge_number VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 3. WASTE CATEGORIES & PRICE LISTS
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS waste_categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(80) NOT NULL UNIQUE, -- 'Paper & Cardboard', 'Plastics (PET/HDPE)', 'Metals (Iron/Aluminium/Copper)', 'Glass', 'E-Waste', 'Textiles', 'Organic'
    category_code VARCHAR(20) NOT NULL UNIQUE,
    description TEXT,
    base_price_per_kg DECIMAL(8, 2) NOT NULL,
    carbon_factor_kg_per_kg DECIMAL(6, 3) NOT NULL, -- kg CO2 avoided per kg recycled
    icon_name VARCHAR(50),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS waste_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    category_id INT NOT NULL,
    item_name VARCHAR(100) NOT NULL,
    min_price_per_kg DECIMAL(8, 2) NOT NULL,
    max_price_per_kg DECIMAL(8, 2) NOT NULL,
    recycling_instructions TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES waste_categories(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS price_lists (
    id INT AUTO_INCREMENT PRIMARY KEY,
    category_id INT NOT NULL,
    city VARCHAR(100) DEFAULT 'Mumbai',
    price_per_kg DECIMAL(8, 2) NOT NULL,
    updated_by_user_id INT,
    effective_from TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES waste_categories(id) ON DELETE CASCADE,
    FOREIGN KEY (updated_by_user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 4. PICKUP REQUESTS & WORKFLOW
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS pickup_requests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    booking_reference VARCHAR(30) NOT NULL UNIQUE,
    citizen_id INT NOT NULL,
    collector_id INT NULL,
    category_id INT NOT NULL,
    status VARCHAR(30) DEFAULT 'pending', -- 'pending', 'accepted', 'on_the_way', 'arrived', 'collecting', 'completed', 'cancelled'
    estimated_weight_kg DECIMAL(8, 2) NOT NULL,
    actual_weight_kg DECIMAL(8, 2) NULL,
    estimated_amount DECIMAL(10, 2) DEFAULT 0.00,
    final_amount DECIMAL(10, 2) DEFAULT 0.00,
    carbon_saved_kg DECIMAL(8, 2) DEFAULT 0.00,
    eco_points_awarded INT DEFAULT 0,
    pickup_date DATE NOT NULL,
    pickup_time_slot VARCHAR(50) NOT NULL,
    pickup_address TEXT NOT NULL,
    pickup_latitude DECIMAL(10, 7) NOT NULL,
    pickup_longitude DECIMAL(10, 7) NOT NULL,
    additional_notes TEXT,
    before_photo_url VARCHAR(255),
    after_photo_url VARCHAR(255),
    digital_receipt_number VARCHAR(50),
    payment_mode VARCHAR(30) DEFAULT 'upi', -- 'cash', 'upi', 'wallet', 'bank_transfer'
    payment_status VARCHAR(30) DEFAULT 'unpaid', -- 'unpaid', 'paid', 'refunded'
    started_at TIMESTAMP NULL,
    completed_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (citizen_id) REFERENCES citizens(id) ON DELETE RESTRICT,
    FOREIGN KEY (collector_id) REFERENCES collectors(id) ON DELETE SET NULL,
    FOREIGN KEY (category_id) REFERENCES waste_categories(id) ON DELETE RESTRICT,
    INDEX idx_pickup_status (status),
    INDEX idx_pickup_ref (booking_reference)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS pickup_history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    pickup_id INT NOT NULL,
    status VARCHAR(30) NOT NULL,
    actor_id INT NOT NULL,
    actor_role VARCHAR(30) NOT NULL,
    latitude DECIMAL(10, 7) NULL,
    longitude DECIMAL(10, 7) NULL,
    note VARCHAR(255),
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (pickup_id) REFERENCES pickup_requests(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS waste_images (
    id INT AUTO_INCREMENT PRIMARY KEY,
    pickup_id INT NULL,
    uploaded_by_user_id INT NOT NULL,
    image_url VARCHAR(255) NOT NULL,
    image_type VARCHAR(30) DEFAULT 'pre_scan', -- 'pre_scan', 'before_pickup', 'after_pickup', 'scale_reading'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (pickup_id) REFERENCES pickup_requests(id) ON DELETE SET NULL,
    FOREIGN KEY (uploaded_by_user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 5. FINANCES, WALLET & PAYMENTS
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS wallets (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    balance DECIMAL(12, 2) DEFAULT 0.00,
    frozen_balance DECIMAL(12, 2) DEFAULT 0.00,
    total_earned DECIMAL(12, 2) DEFAULT 0.00,
    total_withdrawn DECIMAL(12, 2) DEFAULT 0.00,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS payments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    payment_reference VARCHAR(50) NOT NULL UNIQUE,
    pickup_id INT NULL,
    payer_user_id INT NOT NULL,
    payee_user_id INT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    payment_mode VARCHAR(30) NOT NULL, -- 'upi', 'cash', 'wallet', 'bank_transfer'
    status VARCHAR(30) DEFAULT 'success', -- 'pending', 'success', 'failed'
    transaction_note VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (pickup_id) REFERENCES pickup_requests(id) ON DELETE SET NULL,
    FOREIGN KEY (payer_user_id) REFERENCES users(id) ON DELETE RESTRICT,
    FOREIGN KEY (payee_user_id) REFERENCES users(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    wallet_id INT NOT NULL,
    type VARCHAR(30) NOT NULL, -- 'credit', 'debit'
    amount DECIMAL(10, 2) NOT NULL,
    balance_after DECIMAL(12, 2) NOT NULL,
    reference_type VARCHAR(50), -- 'pickup_sale', 'wallet_recharge', 'withdrawal', 'eco_bonus'
    reference_id INT,
    description VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (wallet_id) REFERENCES wallets(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 6. RECYCLER MARKETPLACE & BULK ORDERS
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS scrap_marketplace_listings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    seller_collector_id INT NOT NULL,
    category_id INT NOT NULL,
    available_weight_kg DECIMAL(10, 2) NOT NULL,
    asking_price_per_kg DECIMAL(8, 2) NOT NULL,
    location_hub VARCHAR(100) NOT NULL,
    quality_grade VARCHAR(20) DEFAULT 'Grade A', -- 'Grade A', 'Grade B', 'Mixed'
    status VARCHAR(30) DEFAULT 'available', -- 'available', 'reserved', 'sold'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (seller_collector_id) REFERENCES collectors(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES waste_categories(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS recycler_orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_reference VARCHAR(30) NOT NULL UNIQUE,
    recycler_id INT NOT NULL,
    listing_id INT NOT NULL,
    quantity_kg DECIMAL(10, 2) NOT NULL,
    total_amount DECIMAL(12, 2) NOT NULL,
    status VARCHAR(30) DEFAULT 'confirmed', -- 'confirmed', 'in_transit', 'delivered', 'processed'
    transport_tracking_id VARCHAR(50),
    delivery_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (recycler_id) REFERENCES recyclers(id) ON DELETE RESTRICT,
    FOREIGN KEY (listing_id) REFERENCES scrap_marketplace_listings(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS recycling_batches (
    id INT AUTO_INCREMENT PRIMARY KEY,
    batch_number VARCHAR(50) NOT NULL UNIQUE,
    recycler_id INT NOT NULL,
    order_id INT NULL,
    material_type VARCHAR(80) NOT NULL,
    input_weight_tonnes DECIMAL(10, 2) NOT NULL,
    output_weight_tonnes DECIMAL(10, 2) NOT NULL,
    processing_stage VARCHAR(50) DEFAULT 'Sorted', -- 'Sorted', 'Baled', 'Shredded', 'Granulated', 'Recycled Flakes'
    carbon_credits_earned DECIMAL(10, 2) DEFAULT 0.00,
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP NULL,
    FOREIGN KEY (recycler_id) REFERENCES recyclers(id) ON DELETE CASCADE,
    FOREIGN KEY (order_id) REFERENCES recycler_orders(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 7. REWARD POINTS, BADGES & LEADERBOARD
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS reward_points (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    points INT NOT NULL,
    event_type VARCHAR(50) NOT NULL, -- 'pickup_complete', 'ai_scan_bonus', 'referral', 'campaign_bonus'
    reference_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS badges (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    code VARCHAR(50) NOT NULL UNIQUE, -- 'first_step', 'centurion_100kg', 'eco_warrior_500kg', 'planet_guardian_1000kg'
    description TEXT,
    icon_name VARCHAR(50),
    required_kg DECIMAL(8, 2) NOT NULL,
    bonus_points INT DEFAULT 100
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS user_badges (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    badge_id INT NOT NULL,
    unlocked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (badge_id) REFERENCES badges(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_badge (user_id, badge_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS coupons (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    code VARCHAR(50) NOT NULL UNIQUE,
    brand_partner VARCHAR(100) NOT NULL,
    discount_text VARCHAR(100) NOT NULL,
    points_required INT NOT NULL,
    expiry_date DATE,
    is_active BOOLEAN DEFAULT TRUE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS certificates (
    id INT AUTO_INCREMENT PRIMARY KEY,
    certificate_number VARCHAR(50) NOT NULL UNIQUE,
    user_id INT NOT NULL,
    title VARCHAR(150) NOT NULL,
    total_kg_certified DECIMAL(10, 2) NOT NULL,
    carbon_saved_certified DECIMAL(10, 2) NOT NULL,
    trees_saved_equivalent DECIMAL(6, 2) NOT NULL,
    qr_verification_code VARCHAR(100) NOT NULL,
    issue_date DATE NOT NULL,
    pdf_url VARCHAR(255),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 8. COMPLAINTS, REPLIES & FEEDBACK
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS complaints (
    id INT AUTO_INCREMENT PRIMARY KEY,
    complaint_ticket VARCHAR(30) NOT NULL UNIQUE,
    citizen_id INT NOT NULL,
    collector_id INT NULL,
    pickup_id INT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(50) DEFAULT 'Service Quality', -- 'Late Arrival', 'Payment Issue', 'Weighing Discrepancy', 'Behaviour', 'Other'
    status VARCHAR(30) DEFAULT 'pending', -- 'pending', 'in_progress', 'resolved', 'closed'
    priority VARCHAR(20) DEFAULT 'medium', -- 'low', 'medium', 'high', 'urgent'
    resolved_by_admin_id INT NULL,
    resolution_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (citizen_id) REFERENCES citizens(id) ON DELETE CASCADE,
    FOREIGN KEY (collector_id) REFERENCES collectors(id) ON DELETE SET NULL,
    FOREIGN KEY (pickup_id) REFERENCES pickup_requests(id) ON DELETE SET NULL,
    FOREIGN KEY (resolved_by_admin_id) REFERENCES government_admins(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS complaint_replies (
    id INT AUTO_INCREMENT PRIMARY KEY,
    complaint_id INT NOT NULL,
    author_user_id INT NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (complaint_id) REFERENCES complaints(id) ON DELETE CASCADE,
    FOREIGN KEY (author_user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS feedback (
    id INT AUTO_INCREMENT PRIMARY KEY,
    pickup_id INT NOT NULL UNIQUE,
    citizen_id INT NOT NULL,
    collector_id INT NOT NULL,
    rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    review TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (pickup_id) REFERENCES pickup_requests(id) ON DELETE CASCADE,
    FOREIGN KEY (citizen_id) REFERENCES citizens(id) ON DELETE CASCADE,
    FOREIGN KEY (collector_id) REFERENCES collectors(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 9. NOTIFICATIONS, AI PREDICTIONS & GEO TRACKING
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    title VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) DEFAULT 'general', -- 'pickup_update', 'payment', 'reward', 'kyc', 'complaint'
    link_url VARCHAR(255),
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_read (user_id, is_read)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS ai_predictions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    image_url VARCHAR(255),
    predicted_category VARCHAR(80) NOT NULL,
    confidence_score DECIMAL(5, 4) NOT NULL,
    estimated_weight_kg DECIMAL(8, 2) NOT NULL,
    estimated_market_price DECIMAL(10, 2) NOT NULL,
    recyclability_percentage DECIMAL(5, 2) NOT NULL,
    hazard_detected BOOLEAN DEFAULT FALSE,
    hazard_type VARCHAR(100),
    ai_suggestions TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS collector_locations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    collector_id INT NOT NULL,
    latitude DECIMAL(10, 7) NOT NULL,
    longitude DECIMAL(10, 7) NOT NULL,
    heading DECIMAL(5, 2) DEFAULT 0.00,
    speed_kmh DECIMAL(5, 2) DEFAULT 0.00,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (collector_id) REFERENCES collectors(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 10. SYSTEM GOVERNANCE, CAMPAIGNS & AUDIT
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS campaigns (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    banner_url VARCHAR(255),
    ward VARCHAR(50) DEFAULT 'All Wards',
    description TEXT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    reward_multiplier DECIMAL(3, 1) DEFAULT 1.5,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS otp_verifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    phone_or_email VARCHAR(150) NOT NULL,
    otp_code VARCHAR(10) NOT NULL,
    purpose VARCHAR(50) DEFAULT 'registration', -- 'registration', 'login', 'pickup_confirm', 'withdrawal'
    is_consumed BOOLEAN DEFAULT FALSE,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS audit_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NULL,
    action VARCHAR(100) NOT NULL,
    entity_name VARCHAR(80),
    entity_id INT,
    ip_address VARCHAR(45),
    details JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS system_settings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    setting_key VARCHAR(100) NOT NULL UNIQUE,
    setting_value TEXT NOT NULL,
    description VARCHAR(255),
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;
