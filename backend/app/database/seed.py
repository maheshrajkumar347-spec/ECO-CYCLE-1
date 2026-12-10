from datetime import datetime, date, timedelta
from sqlalchemy.orm import Session
from app.core.database import SessionLocal, engine, Base
from app.core.security import get_password_hash
from app.models.all_models import (
    Role, User, Citizen, Collector, Recycler, GovernmentAdmin,
    WasteCategory, WasteItem, PriceList, PickupRequest, PickupHistory,
    Wallet, Transaction, ScrapMarketplaceListing, RecyclingBatch,
    Badge, Coupon, Certificate, Complaint, Campaign, SystemSetting
)

def seed_database():
    Base.metadata.create_all(bind=engine)
    db: Session = SessionLocal()
    
    try:
        # 1. ROLES
        if db.query(Role).count() == 0:
            roles = [
                Role(id=1, name="citizen", description="Resident / Household scheduling scrap pickups"),
                Role(id=2, name="collector", description="EcoCycle Collector executing pickups"),
                Role(id=3, name="recycler", description="Authorized Recycling Enterprise purchasing bulk scrap"),
                Role(id=4, name="government", description="Municipal Corporation / Pollution Control Board officer"),
                Role(id=5, name="super_admin", description="System Administrator")
            ]
            db.add_all(roles)
            db.commit()

        # 2. WASTE CATEGORIES
        if db.query(WasteCategory).count() == 0:
            categories = [
                WasteCategory(id=1, name="Paper & Cardboard", category_code="PAPER", description="Newspapers, cartons, books, magazines", base_price_per_kg=14.00, carbon_factor_kg_per_kg=1.300, icon_name="FileText", is_active=True),
                WasteCategory(id=2, name="Plastics (PET & HDPE)", category_code="PLASTIC", description="Water bottles, milk pouches, plastic drums", base_price_per_kg=18.00, carbon_factor_kg_per_kg=1.800, icon_name="Layers", is_active=True),
                WasteCategory(id=3, name="Metals (Iron, Steel, Copper)", category_code="METAL", description="Appliances, copper wiring, tin cans, iron scrap", base_price_per_kg=32.00, carbon_factor_kg_per_kg=4.200, icon_name="Shield", is_active=True),
                WasteCategory(id=4, name="Glass Bottles & Containers", category_code="GLASS", description="Beer bottles, jam jars, glass panels", base_price_per_kg=6.00, carbon_factor_kg_per_kg=0.500, icon_name="Wine", is_active=True),
                WasteCategory(id=5, name="E-Waste & Electronics", category_code="EWASTE", description="Laptops, smartphones, printed circuit boards, cables", base_price_per_kg=45.00, carbon_factor_kg_per_kg=6.500, icon_name="Cpu", is_active=True),
                WasteCategory(id=6, name="Textiles & Old Clothes", category_code="TEXTILE", description="Cotton clothes, bedsheets, denim, curtains", base_price_per_kg=8.00, carbon_factor_kg_per_kg=1.100, icon_name="Scissors", is_active=True),
                WasteCategory(id=7, name="Organic & Compostable", category_code="ORGANIC", description="Bulk dry organic matter, horticultural garden biomass", base_price_per_kg=2.00, carbon_factor_kg_per_kg=0.400, icon_name="Sprout", is_active=True)
            ]
            db.add_all(categories)
            db.commit()

        # 3. DEMO USERS (Password: 'Admin@123' for all demo accounts)
        pwd_hash = get_password_hash("Admin@123")
        
        if db.query(User).count() == 0:
            # 1. Citizen
            u_citizen = User(id=1, role_id=1, email="citizen@ecocycle.org", phone="9876543210", password_hash=pwd_hash, full_name="Aarav Sharma", is_active=True, is_verified=True)
            db.add(u_citizen)
            db.flush()
            db.add(Citizen(user_id=u_citizen.id, address_line="Flat 402, Green Meadows Apt, Andheri West", city="Mumbai", ward="Ward-K/West", pincode="400058", latitude=19.1197, longitude=72.8468, total_recycled_kg=142.50, carbon_saved_kg=213.75, eco_points=1420, tier="Silver"))
            db.add(Wallet(user_id=u_citizen.id, balance=650.0, total_earned=2450.0, total_withdrawn=1800.0))

            # 2. Collector
            u_collector = User(id=2, role_id=2, email="collector@ecocycle.org", phone="9876543211", password_hash=pwd_hash, full_name="Ramesh Kumar (EcoCycle Collector)", is_active=True, is_verified=True)
            db.add(u_collector)
            db.flush()
            db.add(Collector(user_id=u_collector.id, aadhaar_number="2345-6789-0123", driving_license="MH-02-2019001234", vehicle_type="Three Wheeler (Tempo)", vehicle_number="MH-02-DW-4921", operating_ward="Ward-K/West", operating_city="Mumbai", upi_id="ramesh.ecocycle@okaxis", kyc_status="approved", is_online=True, current_latitude=19.1182, current_longitude=72.8441, rating=4.90, total_trips=184, total_weight_collected_kg=3420.50))
            db.add(Wallet(user_id=u_collector.id, balance=4820.0, total_earned=38400.0, total_withdrawn=33580.0))

            # 3. Recycler
            u_recycler = User(id=3, role_id=3, email="recycler@ecocycle.org", phone="9876543212", password_hash=pwd_hash, full_name="GreenEarth Polymers Pvt Ltd", is_active=True, is_verified=True)
            db.add(u_recycler)
            db.flush()
            db.add(Recycler(user_id=u_recycler.id, company_name="GreenEarth Polymers Pvt Ltd", gstin="27AAACG0293N1Z8", factory_address="Plot 44, MIDC Industrial Area, Turbhe", city="Navi Mumbai", industrial_license_no="IND-PCB-2023-9941", is_authorized=True, total_processed_tonnes=420.50))
            db.add(Wallet(user_id=u_recycler.id, balance=45000.0, total_earned=150000.0, total_withdrawn=105000.0))

            # 4. Government
            u_govt = User(id=4, role_id=4, email="govt@ecocycle.org", phone="9876543213", password_hash=pwd_hash, full_name="Dr. Priya Deshmukh", is_active=True, is_verified=True)
            db.add(u_govt)
            db.flush()
            db.add(GovernmentAdmin(user_id=u_govt.id, department="Solid Waste Management Division", designation="Senior Municipal Zonal Officer", jurisdiction_city="Mumbai", jurisdiction_ward="All Wards", badge_number="BMC-SWM-409"))

            # 5. Super Admin
            u_admin = User(id=5, role_id=5, email="admin@ecocycle.org", phone="9876543214", password_hash=pwd_hash, full_name="Super Administrator", is_active=True, is_verified=True)
            db.add(u_admin)
            
            # Additional users
            u_citizen2 = User(id=6, role_id=1, email="ananya.iyer@gmail.com", phone="9876543215", password_hash=pwd_hash, full_name="Ananya Iyer", is_active=True, is_verified=True)
            db.add(u_citizen2)
            db.flush()
            db.add(Citizen(user_id=u_citizen2.id, address_line="Villa 12, Sea Breeze Enclave, Bandra West", city="Mumbai", ward="Ward-H/West", pincode="400050", latitude=19.0596, longitude=72.8295, total_recycled_kg=520.00, carbon_saved_kg=780.00, eco_points=5200, tier="Gold"))
            db.add(Wallet(user_id=u_citizen2.id, balance=1250.0, total_earned=6800.0, total_withdrawn=5550.0))

            db.commit()

        # 4. PICKUP REQUESTS
        if db.query(PickupRequest).count() == 0:
            pickups = [
                PickupRequest(
                    id=1, booking_reference="EC-2026-901", citizen_id=1, collector_id=1, category_id=1,
                    status="completed", estimated_weight_kg=25.0, actual_weight_kg=28.0, estimated_amount=350.0,
                    final_amount=392.0, carbon_saved_kg=36.40, eco_points_awarded=280, pickup_date=date.today() - timedelta(days=2),
                    pickup_time_slot="10:00 AM - 12:00 PM", pickup_address="Flat 402, Green Meadows Apt, Andheri West",
                    pickup_latitude=19.1197, pickup_longitude=72.8468, additional_notes="Bundled newspapers and cardboard packaging",
                    digital_receipt_number="REC-EC-2026-901", payment_mode="upi", payment_status="paid",
                    started_at=datetime.utcnow() - timedelta(days=2, hours=2), completed_at=datetime.utcnow() - timedelta(days=2, hours=1)
                ),
                PickupRequest(
                    id=2, booking_reference="EC-2026-902", citizen_id=1, collector_id=1, category_id=2,
                    status="on_the_way", estimated_weight_kg=15.0, actual_weight_kg=None, estimated_amount=270.0,
                    final_amount=0.0, carbon_saved_kg=27.00, eco_points_awarded=0, pickup_date=date.today(),
                    pickup_time_slot="02:00 PM - 04:00 PM", pickup_address="Flat 402, Green Meadows Apt, Andheri West",
                    pickup_latitude=19.1197, pickup_longitude=72.8468, additional_notes="Plastic bottles and detergent containers",
                    payment_mode="upi", payment_status="unpaid", started_at=datetime.utcnow() - timedelta(minutes=20)
                ),
                PickupRequest(
                    id=3, booking_reference="EC-2026-903", citizen_id=2, collector_id=1, category_id=5,
                    status="completed", estimated_weight_kg=12.0, actual_weight_kg=14.5, estimated_amount=540.0,
                    final_amount=652.5, carbon_saved_kg=94.25, eco_points_awarded=145, pickup_date=date.today() - timedelta(days=1),
                    pickup_time_slot="11:00 AM - 01:00 PM", pickup_address="Villa 12, Sea Breeze Enclave, Bandra West",
                    pickup_latitude=19.0596, pickup_longitude=72.8295, additional_notes="Old laptop scrap and UPS battery",
                    digital_receipt_number="REC-EC-2026-903", payment_mode="wallet", payment_status="paid"
                ),
                PickupRequest(
                    id=4, booking_reference="EC-2026-904", citizen_id=1, collector_id=None, category_id=3,
                    status="pending", estimated_weight_kg=18.0, actual_weight_kg=None, estimated_amount=576.0,
                    final_amount=0.0, carbon_saved_kg=75.60, eco_points_awarded=0, pickup_date=date.today() + timedelta(days=1),
                    pickup_time_slot="09:00 AM - 11:00 AM", pickup_address="Flat 402, Green Meadows Apt, Andheri West",
                    pickup_latitude=19.1197, pickup_longitude=72.8468, additional_notes="Iron grill offcuts and copper wires",
                    payment_mode="cash", payment_status="unpaid"
                )
            ]
            db.add_all(pickups)
            db.commit()

        # 5. MARKETPLACE LISTINGS & BATCHES
        if db.query(ScrapMarketplaceListing).count() == 0:
            listings = [
                ScrapMarketplaceListing(seller_collector_id=1, category_id=1, available_weight_kg=1200.0, asking_price_per_kg=16.50, location_hub="Andheri West Scrap Aggregation Yard", quality_grade="Grade A", status="available"),
                ScrapMarketplaceListing(seller_collector_id=1, category_id=2, available_weight_kg=850.0, asking_price_per_kg=21.00, location_hub="Andheri West Scrap Aggregation Yard", quality_grade="Grade A", status="available"),
                ScrapMarketplaceListing(seller_collector_id=1, category_id=3, available_weight_kg=2400.0, asking_price_per_kg=36.00, location_hub="Bandra Kurla Scrap Facility", quality_grade="Grade A", status="available")
            ]
            db.add_all(listings)
            
            batches = [
                RecyclingBatch(batch_number="BATCH-2026-PET-081", recycler_id=1, material_type="PET Bottles (High Quality)", input_weight_tonnes=12.50, output_weight_tonnes=11.20, processing_stage="Granulated Flakes", carbon_credits_earned=22.40),
                RecyclingBatch(batch_number="BATCH-2026-HDPE-094", recycler_id=1, material_type="HDPE Drums & Crates", input_weight_tonnes=8.20, output_weight_tonnes=7.80, processing_stage="Shredded Pellets", carbon_credits_earned=14.80)
            ]
            db.add_all(batches)
            db.commit()

        # 6. BADGES & COUPONS
        if db.query(Badge).count() == 0:
            badges = [
                Badge(id=1, name="First Step Recycler", code="first_step", description="Completed your very first doorstep scrap collection", icon_name="Award", required_kg=1.0, bonus_points=50),
                Badge(id=2, name="Centurion Eco Hero", code="centurion_100kg", description="Successfully diverted over 100 kg of recyclable waste from landfills", icon_name="Award", required_kg=100.0, bonus_points=200),
                Badge(id=3, name="Planet Guardian", code="eco_warrior_500kg", description="Diverted over 500 kg of municipal waste into formal recycling streams", icon_name="Award", required_kg=500.0, bonus_points=500),
                Badge(id=4, name="Circular Economy Champion", code="planet_guardian_1000kg", description="Achieved the 1-Tonne recycling milestone with zero landfill footprint", icon_name="Award", required_kg=1000.0, bonus_points=1200)
            ]
            db.add_all(badges)
            
            coupons = [
                Coupon(id=1, title="₹100 Off on Organic Groceries", code="NATURE100", brand_partner="Nature Basket", discount_text="₹100 Instant Discount on ₹500+", points_required=300, expiry_date=date(2026, 12, 31), is_active=True),
                Coupon(id=2, title="20% Off Sustainable Fashion", code="ECOWEAR20", brand_partner="Bamboo Tribe", discount_text="20% off all organic cotton apparel", points_required=500, expiry_date=date(2026, 12, 31), is_active=True),
                Coupon(id=3, title="₹250 Off Swiggy Green Groceries", code="SWIGGY250", brand_partner="Swiggy Instamart", discount_text="₹250 off on minimal-plastic delivery orders", points_required=750, expiry_date=date(2026, 12, 31), is_active=True)
            ]
            db.add_all(coupons)
            db.commit()

        # 7. CERTIFICATES & COMPLAINTS
        if db.query(Certificate).count() == 0:
            cert = Certificate(
                id=1, certificate_number="CERT-EC-2026-4401", user_id=1,
                title="Official Green Citizen Certification (MCGM & SIH)",
                total_kg_certified=142.50, carbon_saved_certified=213.75,
                trees_saved_equivalent=10.68, qr_verification_code="VERIFY-EC-CERT-2026-4401-ARAV",
                issue_date=date.today() - timedelta(days=2)
            )
            db.add(cert)
            
            complaint = Complaint(
                id=1, complaint_ticket="TKT-2026-101", citizen_id=1, collector_id=1, pickup_id=1,
                title="Digital weighing scale calibration check",
                description="Scale took 2 attempts to zero balance. Collector verified reading with standard calibration weight.",
                category="Weighing Discrepancy", status="resolved", priority="low",
                resolution_notes="Officer verified scale calibration batch stamp MH-2026-092. Calibration confirmed accurate."
            )
            db.add(complaint)
            
            campaign = Campaign(
                id=1, title="Mission Zero E-Waste Mumbai 2026", ward="All Wards",
                description="Earn 2x Eco Points on all electronic waste pickups throughout this month to combat toxic e-scrap!",
                start_date=date.today() - timedelta(days=10), end_date=date.today() + timedelta(days=20),
                reward_multiplier=2.0, is_active=True
            )
            db.add(campaign)
            
            settings = [
                SystemSetting(setting_key="platform_commission_percent", setting_value="2.5", description="Platform facilitation fee"),
                SystemSetting(setting_key="ai_detection_confidence_threshold", setting_value="0.75", description="Confidence threshold for auto selection"),
                SystemSetting(setting_key="sms_otp_simulation_mode", setting_value="true", description="Fixed demo OTP 123456"),
                SystemSetting(setting_key="carbon_tree_conversion_factor", setting_value="20.0", description="kg CO2 per tree")
            ]
            db.add_all(settings)
            db.commit()

    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()
    print("Database seeding completed successfully!")
