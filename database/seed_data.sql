-- =====================================================================
-- ECOCYCLE - SEED DATA (MySQL 8.x)
-- Default test credentials and initial realistic state
-- =====================================================================

USE ecocycle_db;

-- 1. ROLES
INSERT INTO roles (id, name, description) VALUES
(1, 'citizen', 'Resident / Household user who schedules scrap pickups and earns eco rewards'),
(2, 'collector', 'EcoCycle Waste Collector who executes pickups, weighs scrap, and earns livelihood'),
(3, 'recycler', 'Authorized Recycling Enterprise / Processing plant purchasing bulk scrap'),
(4, 'government', 'Municipal Corporation / Pollution Control Board officer monitoring ward-level recycling'),
(5, 'super_admin', 'System Administrator with full platform controls')
ON DUPLICATE KEY UPDATE name=VALUES(name);

-- 2. USERS (Default password for all test users: 'Admin@123' -> bcrypt hash)
-- bcrypt hash for 'Admin@123' : $2b$12$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW
INSERT INTO users (id, role_id, email, phone, password_hash, full_name, is_active, is_verified) VALUES
(1, 1, 'citizen@ecocycle.org', '9876543210', '$2b$12$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 'Aarav Sharma', TRUE, TRUE),
(2, 2, 'collector@ecocycle.org', '9876543211', '$2b$12$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 'Ramesh Kumar (EcoCycle Collector)', TRUE, TRUE),
(3, 3, 'recycler@ecocycle.org', '9876543212', '$2b$12$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 'GreenEarth Polymers Pvt Ltd', TRUE, TRUE),
(4, 4, 'govt@ecocycle.org', '9876543213', '$2b$12$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 'Dr. Priya Deshmukh (MCGM Officer)', TRUE, TRUE),
(5, 5, 'admin@ecocycle.org', '9876543214', '$2b$12$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 'Super Administrator', TRUE, TRUE),
(6, 1, 'ananya.iyer@gmail.com', '9876543215', '$2b$12$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 'Ananya Iyer', TRUE, TRUE),
(7, 2, 'vikram.collector@gmail.com', '9876543216', '$2b$12$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 'Vikram Yadav', TRUE, TRUE)
ON DUPLICATE KEY UPDATE full_name=VALUES(full_name);

-- 3. PROFILES
INSERT INTO citizens (id, user_id, address_line, city, ward, pincode, latitude, longitude, total_recycled_kg, carbon_saved_kg, eco_points, tier) VALUES
(1, 1, 'Flat 402, Green Meadows Apt, Andheri West', 'Mumbai', 'Ward-K/West', '400058', 19.1197000, 72.8468000, 142.50, 213.75, 1420, 'Silver'),
(2, 6, 'Villa 12, Sea Breeze Enclave, Bandra West', 'Mumbai', 'Ward-H/West', '400050', 19.0596000, 72.8295000, 520.00, 780.00, 5200, 'Gold')
ON DUPLICATE KEY UPDATE total_recycled_kg=VALUES(total_recycled_kg);

INSERT INTO collectors (id, user_id, aadhaar_number, driving_license, vehicle_type, vehicle_number, operating_ward, operating_city, upi_id, kyc_status, is_online, current_latitude, current_longitude, rating, total_trips, total_weight_collected_kg) VALUES
(1, 2, '2345-6789-0123', 'MH-02-2019001234', 'Three Wheeler (Tempo)', 'MH-02-DW-4921', 'Ward-K/West', 'Mumbai', 'ramesh.ecocycle@okaxis', 'approved', TRUE, 19.1182000, 72.8441000, 4.90, 184, 3420.50),
(2, 7, '8765-4321-0987', 'MH-03-2021008765', 'Mini Truck (Tata Ace)', 'MH-03-AX-8812', 'Ward-H/West', 'Mumbai', 'vikram.scrap@okhdfc', 'approved', TRUE, 19.0620000, 72.8310000, 4.85, 92, 1980.00)
ON DUPLICATE KEY UPDATE rating=VALUES(rating);

INSERT INTO recyclers (id, user_id, company_name, gstin, factory_address, city, industrial_license_no, is_authorized, total_processed_tonnes) VALUES
(1, 3, 'GreenEarth Polymers Pvt Ltd', '27AAACG0293N1Z8', 'Plot 44, MIDC Industrial Area, Turbhe', 'Navi Mumbai', 'IND-PCB-2023-9941', TRUE, 420.50)
ON DUPLICATE KEY UPDATE company_name=VALUES(company_name);

INSERT INTO government_admins (id, user_id, department, designation, jurisdiction_city, jurisdiction_ward, badge_number) VALUES
(1, 4, 'Solid Waste Management Division', 'Senior Municipal Zonal Officer', 'Mumbai', 'All Wards', 'BMC-SWM-409')
ON DUPLICATE KEY UPDATE designation=VALUES(designation);

-- 4. WALLETS
INSERT INTO wallets (id, user_id, balance, total_earned, total_withdrawn) VALUES
(1, 1, 650.00, 2450.00, 1800.00),
(2, 2, 4820.00, 38400.00, 33580.00),
(3, 3, 45000.00, 150000.00, 105000.00),
(4, 6, 1250.00, 6800.00, 5550.00),
(5, 7, 2100.00, 19500.00, 17400.00)
ON DUPLICATE KEY UPDATE balance=VALUES(balance);

-- 5. WASTE CATEGORIES & PRICE LISTS
INSERT INTO waste_categories (id, name, category_code, description, base_price_per_kg, carbon_factor_kg_per_kg, icon_name, is_active) VALUES
(1, 'Paper & Cardboard', 'PAPER', 'Newspapers, cartons, books, magazines, office shredded paper', 14.00, 1.300, 'FileText', TRUE),
(2, 'Plastics (PET & HDPE)', 'PLASTIC', 'Water bottles, milk pouches, shampoo containers, plastic drums', 18.00, 1.800, 'Layers', TRUE),
(3, 'Metals (Iron, Steel, Copper)', 'METAL', 'Old appliances, copper wiring, tin cans, iron rods, brass items', 32.00, 4.200, 'Shield', TRUE),
(4, 'Glass Bottles & Containers', 'GLASS', 'Beer bottles, jam jars, glass panels (unbroken)', 6.00, 0.500, 'Wine', TRUE),
(5, 'E-Waste & Electronics', 'EWASTE', 'Laptops, mobile phones, printed circuit boards, cables, chargers', 45.00, 6.500, 'Cpu', TRUE),
(6, 'Textiles & Old Clothes', 'TEXTILE', 'Cotton clothes, bedsheets, denim, curtains', 8.00, 1.100, 'Scissors', TRUE),
(7, 'Organic & Compostable', 'ORGANIC', 'Bulk dry organic matter, horticultural garden clippings', 2.00, 0.400, 'Sprout', TRUE)
ON DUPLICATE KEY UPDATE base_price_per_kg=VALUES(base_price_per_kg);

INSERT INTO waste_items (category_id, item_name, min_price_per_kg, max_price_per_kg, recycling_instructions) VALUES
(1, 'Old Newspaper (Raddi)', 14.00, 16.00, 'Keep dry and tied with string'),
(1, 'Corrugated Cardboard Boxes', 10.00, 12.00, 'Flatten boxes before pickup'),
(2, 'PET Plastic Water Bottles', 16.00, 20.00, 'Rinse and crush bottles'),
(2, 'Hard HDPE Plastic Containers', 22.00, 26.00, 'Empty liquid residues'),
(3, 'Copper Wires / Utensils', 420.00, 480.00, 'Stripped clean of outer insulation for top rates'),
(3, 'Iron Scrap & Rods', 28.00, 32.00, 'Remove non-metallic attachments'),
(3, 'Aluminium Cans & Sections', 110.00, 130.00, 'Clean and crush cans'),
(4, 'Beer & Liquor Bottles', 4.00, 8.00, 'Do not break; keep in carton'),
(5, 'Smartphones & Tablets (Defunct)', 50.00, 150.00, 'Factory reset if possible; handle battery safely'),
(5, 'Laptops & Desktop CPU scrap', 120.00, 250.00, 'Remove storage drives if personal data exists')
ON DUPLICATE KEY UPDATE item_name=VALUES(item_name);

-- 6. SAMPLE PICKUP REQUESTS
INSERT INTO pickup_requests (id, booking_reference, citizen_id, collector_id, category_id, status, estimated_weight_kg, actual_weight_kg, estimated_amount, final_amount, carbon_saved_kg, eco_points_awarded, pickup_date, pickup_time_slot, pickup_address, pickup_latitude, pickup_longitude, additional_notes, payment_mode, payment_status, started_at, completed_at) VALUES
(1, 'EC-2026-901', 1, 1, 1, 'completed', 25.00, 28.00, 350.00, 392.00, 36.40, 280, '2026-09-08', '10:00 AM - 12:00 PM', 'Flat 402, Green Meadows Apt, Andheri West', 19.1197000, 72.8468000, 'Bundled newspapers and Amazon packaging boxes', 'upi', 'paid', '2026-09-08 10:15:00', '2026-09-08 10:45:00'),
(2, 'EC-2026-902', 1, 1, 2, 'on_the_way', 15.00, NULL, 270.00, 0.00, 27.00, 0, '2026-09-10', '02:00 PM - 04:00 PM', 'Flat 402, Green Meadows Apt, Andheri West', 19.1197000, 72.8468000, 'Plastic bottles and milk pouches collected over 3 weeks', 'upi', 'unpaid', '2026-09-10 13:45:00', NULL),
(3, 'EC-2026-903', 2, 2, 5, 'completed', 12.00, 14.50, 540.00, 652.50, 94.25, 145, '2026-09-09', '11:00 AM - 01:00 PM', 'Villa 12, Sea Breeze Enclave, Bandra West', 19.0596000, 72.8295000, 'Old UPS battery, microwave parts, and copper wiring', 'wallet', 'paid', '2026-09-09 11:20:00', '2026-09-09 12:05:00'),
(4, 'EC-2026-904', 1, NULL, 3, 'pending', 18.00, NULL, 576.00, 0.00, 75.60, 0, '2026-09-11', '09:00 AM - 11:00 AM', 'Flat 402, Green Meadows Apt, Andheri West', 19.1197000, 72.8468000, 'Iron gate offcuts and aluminium soda cans', 'cash', 'unpaid', NULL, NULL)
ON DUPLICATE KEY UPDATE booking_reference=VALUES(booking_reference);

-- 7. RECYCLER MARKETPLACE & BATCHES
INSERT INTO scrap_marketplace_listings (id, seller_collector_id, category_id, available_weight_kg, asking_price_per_kg, location_hub, quality_grade, status) VALUES
(1, 1, 1, 1200.00, 16.50, 'Andheri West Scrap Aggregation Yard', 'Grade A', 'available'),
(2, 1, 2, 850.00, 21.00, 'Andheri West Scrap Aggregation Yard', 'Grade A', 'available'),
(3, 2, 3, 2400.00, 36.00, 'Bandra Kurla Scrap Facility', 'Grade A', 'available'),
(4, 2, 5, 450.00, 55.00, 'Bandra Kurla Scrap Facility', 'Mixed', 'reserved')
ON DUPLICATE KEY UPDATE asking_price_per_kg=VALUES(asking_price_per_kg);

INSERT INTO recycling_batches (batch_number, recycler_id, material_type, input_weight_tonnes, output_weight_tonnes, processing_stage, carbon_credits_earned) VALUES
( 'BATCH-2026-PET-081', 1, 'PET Bottles (High Quality)', 12.50, 11.20, 'Granulated Flakes', 22.40),
( 'BATCH-2026-HDPE-094', 1, 'HDPE Drums & Crates', 8.20, 7.80, 'Shredded Pellets', 14.80)
ON DUPLICATE KEY UPDATE material_type=VALUES(material_type);

-- 8. BADGES & COUPONS
INSERT INTO badges (id, name, code, description, icon_name, required_kg, bonus_points) VALUES
(1, 'First Step Recycler', 'first_step', 'Completed your very first doorstep scrap collection', 'Award', 1.00, 50),
(2, 'Centurion Eco Hero', 'centurion_100kg', 'Successfully diverted over 100 kg of recyclable waste from landfills', 'Award', 100.00, 200),
(3, 'Planet Guardian', 'eco_warrior_500kg', 'Diverted over 500 kg of municipal waste into formal recycling streams', 'Award', 500.00, 500),
(4, 'Circular Economy Champion', 'planet_guardian_1000kg', 'Achieved the 1-Tonne recycling milestone with zero landfill footprint', 'Award', 1000.00, 1200)
ON DUPLICATE KEY UPDATE name=VALUES(name);

INSERT INTO coupons (id, title, code, brand_partner, discount_text, points_required, expiry_date, is_active) VALUES
(1, '₹100 Off on Organic Groceries', 'NATURE100', 'Nature Basket', '₹100 Instant Discount on ₹500+', 300, '2026-12-31', TRUE),
(2, '20% Off Sustainable Fashion', 'ECOWEAR20', 'Bamboo Tribe', '20% off all organic cotton apparel', 500, '2026-12-31', TRUE),
(3, '₹250 Off Swiggy Green Groceries', 'SWIGGY250', 'Swiggy Instamart', '₹250 off on minimal-plastic delivery orders', 750, '2026-12-31', TRUE)
ON DUPLICATE KEY UPDATE title=VALUES(title);

-- 9. CERTIFICATES
INSERT INTO certificates (id, certificate_number, user_id, title, total_kg_certified, carbon_saved_certified, trees_saved_equivalent, qr_verification_code, issue_date) VALUES
(1, 'CERT-EC-2026-4401', 1, 'Official Green Citizen Certification (MCGM & SIH)', 142.50, 213.75, 10.68, 'VERIFY-EC-CERT-2026-4401-ARAV', '2026-09-08')
ON DUPLICATE KEY UPDATE certificate_number=VALUES(certificate_number);

-- 10. COMPLAINTS
INSERT INTO complaints (id, complaint_ticket, citizen_id, collector_id, pickup_id, title, description, category, status, priority) VALUES
(1, 'TKT-2026-101', 1, 1, 1, 'Digital weighing scale minor discrepancy', 'The weighing scale took 2 attempts to zero balance, but collector was polite and handled it well.', 'Weighing Discrepancy', 'resolved', 'low')
ON DUPLICATE KEY UPDATE complaint_ticket=VALUES(complaint_ticket);

-- 11. CAMPAIGNS
INSERT INTO campaigns (id, title, ward, description, start_date, end_date, reward_multiplier, is_active) VALUES
(1, 'Mission Zero E-Waste Mumbai 2026', 'All Wards', 'Earn 2x Eco Points on all electronic waste pickups throughout this month to combat toxic e-scrap!', '2026-09-01', '2026-09-30', 2.0, TRUE),
(2, 'Swachh Ward-K/West Plastic Drive', 'Ward-K/West', 'Special doorstep collection drive for single-use plastic alternatives and HDPE scrap.', '2026-09-05', '2026-09-25', 1.5, TRUE)
ON DUPLICATE KEY UPDATE title=VALUES(title);

-- 12. SYSTEM SETTINGS
INSERT INTO system_settings (setting_key, setting_value, description) VALUES
('platform_commission_percent', '2.5', 'Platform facilitation fee on recycler bulk transactions'),
('ai_detection_confidence_threshold', '0.75', 'Minimum confidence score required for auto-category selection'),
('sms_otp_simulation_mode', 'true', 'Simulate SMS gateway with fixed demo OTP 123456 in dev mode'),
('carbon_tree_conversion_factor', '20.0', 'kg of CO2 reduction equivalent to 1 mature tree planted per year')
ON DUPLICATE KEY UPDATE setting_value=VALUES(setting_value);
