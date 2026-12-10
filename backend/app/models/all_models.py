from datetime import datetime
from sqlalchemy import (
    Column, Integer, String, Float, Boolean, DateTime, ForeignKey, 
    Text, Numeric, Date, JSON, Enum
)
from sqlalchemy.orm import relationship
from app.core.database import Base

# ---------------------------------------------------------------------
# 1. ROLES & USERS
# ---------------------------------------------------------------------
class Role(Base):
    __tablename__ = "roles"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(50), unique=True, nullable=False) # citizen, collector, recycler, government, super_admin
    description = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    users = relationship("User", back_populates="role")

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    role_id = Column(Integer, ForeignKey("roles.id"), nullable=False)
    email = Column(String(150), unique=True, index=True, nullable=True)
    phone = Column(String(20), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    full_name = Column(String(120), nullable=False)
    avatar_url = Column(String(255), nullable=True)
    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    role = relationship("Role", back_populates="users")
    citizen_profile = relationship("Citizen", back_populates="user", uselist=False, cascade="all, delete-orphan")
    collector_profile = relationship("Collector", back_populates="user", uselist=False, cascade="all, delete-orphan")
    recycler_profile = relationship("Recycler", back_populates="user", uselist=False, cascade="all, delete-orphan")
    government_profile = relationship("GovernmentAdmin", back_populates="user", uselist=False, cascade="all, delete-orphan")
    wallet = relationship("Wallet", back_populates="user", uselist=False, cascade="all, delete-orphan")
    notifications = relationship("Notification", back_populates="user", cascade="all, delete-orphan")
    reward_points_history = relationship("RewardPoint", back_populates="user", cascade="all, delete-orphan")
    badges = relationship("UserBadge", back_populates="user", cascade="all, delete-orphan")
    certificates = relationship("Certificate", back_populates="user", cascade="all, delete-orphan")
    ai_predictions = relationship("AIPrediction", back_populates="user", cascade="all, delete-orphan")

# ---------------------------------------------------------------------
# 2. ROLE PROFILES
# ---------------------------------------------------------------------
class Citizen(Base):
    __tablename__ = "citizens"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    address_line = Column(Text, nullable=True)
    city = Column(String(100), default="Mumbai")
    ward = Column(String(50), default="Ward-G/North")
    pincode = Column(String(10), nullable=True)
    latitude = Column(Float, default=19.0760)
    longitude = Column(Float, default=72.8777)
    total_recycled_kg = Column(Float, default=0.0)
    carbon_saved_kg = Column(Float, default=0.0)
    eco_points = Column(Integer, default=0)
    tier = Column(String(20), default="Bronze") # Bronze, Silver, Gold, Diamond
    created_at = Column(DateTime, default=datetime.utcnow)
    
    user = relationship("User", back_populates="citizen_profile")
    pickups = relationship("PickupRequest", back_populates="citizen")
    complaints = relationship("Complaint", back_populates="citizen")

class Collector(Base):
    __tablename__ = "collectors"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    aadhaar_number = Column(String(20), nullable=True)
    driving_license = Column(String(50), nullable=True)
    vehicle_type = Column(String(50), default="Three Wheeler (Tempo)")
    vehicle_number = Column(String(30), nullable=True)
    operating_ward = Column(String(50), default="Ward-G/North")
    operating_city = Column(String(100), default="Mumbai")
    bank_account_number = Column(String(50), nullable=True)
    bank_ifsc = Column(String(20), nullable=True)
    upi_id = Column(String(100), nullable=True)
    kyc_document_url = Column(String(255), nullable=True)
    kyc_status = Column(String(30), default="pending") # pending, approved, rejected
    kyc_approved_at = Column(DateTime, nullable=True)
    is_online = Column(Boolean, default=False)
    current_latitude = Column(Float, default=19.0760)
    current_longitude = Column(Float, default=72.8777)
    rating = Column(Float, default=5.0)
    total_trips = Column(Integer, default=0)
    total_weight_collected_kg = Column(Float, default=0.0)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    user = relationship("User", back_populates="collector_profile")
    assigned_pickups = relationship("PickupRequest", back_populates="collector")
    marketplace_listings = relationship("ScrapMarketplaceListing", back_populates="seller_collector")
    location_logs = relationship("CollectorLocation", back_populates="collector")

class Recycler(Base):
    __tablename__ = "recyclers"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    company_name = Column(String(200), nullable=False)
    gstin = Column(String(30), nullable=False)
    factory_address = Column(Text, nullable=False)
    city = Column(String(100), default="Mumbai")
    industrial_license_no = Column(String(100), nullable=True)
    license_document_url = Column(String(255), nullable=True)
    is_authorized = Column(Boolean, default=True)
    total_processed_tonnes = Column(Float, default=0.0)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    user = relationship("User", back_populates="recycler_profile")
    orders = relationship("RecyclerOrder", back_populates="recycler")
    batches = relationship("RecyclingBatch", back_populates="recycler")

class GovernmentAdmin(Base):
    __tablename__ = "government_admins"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    department = Column(String(100), default="Solid Waste Management")
    designation = Column(String(100), default="Ward Officer")
    jurisdiction_city = Column(String(100), default="Mumbai")
    jurisdiction_ward = Column(String(50), default="All Wards")
    badge_number = Column(String(50), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    user = relationship("User", back_populates="government_profile")

# ---------------------------------------------------------------------
# 3. WASTE CATEGORIES & PRICE LISTS
# ---------------------------------------------------------------------
class WasteCategory(Base):
    __tablename__ = "waste_categories"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(80), unique=True, nullable=False)
    category_code = Column(String(20), unique=True, nullable=False)
    description = Column(Text, nullable=True)
    base_price_per_kg = Column(Float, nullable=False)
    carbon_factor_kg_per_kg = Column(Float, nullable=False) # kg CO2 avoided / kg recycled
    icon_name = Column(String(50), nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    items = relationship("WasteItem", back_populates="category")
    pickups = relationship("PickupRequest", back_populates="category")
    marketplace_listings = relationship("ScrapMarketplaceListing", back_populates="category")

class WasteItem(Base):
    __tablename__ = "waste_items"
    
    id = Column(Integer, primary_key=True, index=True)
    category_id = Column(Integer, ForeignKey("waste_categories.id"), nullable=False)
    item_name = Column(String(100), nullable=False)
    min_price_per_kg = Column(Float, nullable=False)
    max_price_per_kg = Column(Float, nullable=False)
    recycling_instructions = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    category = relationship("WasteCategory", back_populates="items")

class PriceList(Base):
    __tablename__ = "price_lists"
    
    id = Column(Integer, primary_key=True, index=True)
    category_id = Column(Integer, ForeignKey("waste_categories.id"), nullable=False)
    city = Column(String(100), default="Mumbai")
    price_per_kg = Column(Float, nullable=False)
    updated_by_user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    effective_from = Column(DateTime, default=datetime.utcnow)

# ---------------------------------------------------------------------
# 4. PICKUP REQUESTS & WORKFLOW
# ---------------------------------------------------------------------
class PickupRequest(Base):
    __tablename__ = "pickup_requests"
    
    id = Column(Integer, primary_key=True, index=True)
    booking_reference = Column(String(30), unique=True, nullable=False)
    citizen_id = Column(Integer, ForeignKey("citizens.id"), nullable=False)
    collector_id = Column(Integer, ForeignKey("collectors.id"), nullable=True)
    category_id = Column(Integer, ForeignKey("waste_categories.id"), nullable=False)
    status = Column(String(30), default="pending") # pending, accepted, on_the_way, arrived, collecting, completed, cancelled
    estimated_weight_kg = Column(Float, nullable=False)
    actual_weight_kg = Column(Float, nullable=True)
    estimated_amount = Column(Float, default=0.0)
    final_amount = Column(Float, default=0.0)
    carbon_saved_kg = Column(Float, default=0.0)
    eco_points_awarded = Column(Integer, default=0)
    pickup_date = Column(Date, nullable=False)
    pickup_time_slot = Column(String(50), nullable=False)
    pickup_address = Column(Text, nullable=False)
    pickup_latitude = Column(Float, nullable=False)
    pickup_longitude = Column(Float, nullable=False)
    additional_notes = Column(Text, nullable=True)
    before_photo_url = Column(String(255), nullable=True)
    after_photo_url = Column(String(255), nullable=True)
    digital_receipt_number = Column(String(50), nullable=True)
    payment_mode = Column(String(30), default="upi") # cash, upi, wallet, bank_transfer
    payment_status = Column(String(30), default="unpaid") # unpaid, paid, refunded
    started_at = Column(DateTime, nullable=True)
    completed_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    citizen = relationship("Citizen", back_populates="pickups")
    collector = relationship("Collector", back_populates="assigned_pickups")
    category = relationship("WasteCategory", back_populates="pickups")
    history = relationship("PickupHistory", back_populates="pickup", cascade="all, delete-orphan")
    feedback = relationship("Feedback", back_populates="pickup", uselist=False, cascade="all, delete-orphan")

class PickupHistory(Base):
    __tablename__ = "pickup_history"
    
    id = Column(Integer, primary_key=True, index=True)
    pickup_id = Column(Integer, ForeignKey("pickup_requests.id"), nullable=False)
    status = Column(String(30), nullable=False)
    actor_id = Column(Integer, nullable=False)
    actor_role = Column(String(30), nullable=False)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    note = Column(String(255), nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow)
    
    pickup = relationship("PickupRequest", back_populates="history")

# ---------------------------------------------------------------------
# 5. FINANCES, WALLET & PAYMENTS
# ---------------------------------------------------------------------
class Wallet(Base):
    __tablename__ = "wallets"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    balance = Column(Float, default=0.0)
    frozen_balance = Column(Float, default=0.0)
    total_earned = Column(Float, default=0.0)
    total_withdrawn = Column(Float, default=0.0)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    user = relationship("User", back_populates="wallet")
    transactions = relationship("Transaction", back_populates="wallet", cascade="all, delete-orphan")

class Payment(Base):
    __tablename__ = "payments"
    
    id = Column(Integer, primary_key=True, index=True)
    payment_reference = Column(String(50), unique=True, nullable=False)
    pickup_id = Column(Integer, ForeignKey("pickup_requests.id"), nullable=True)
    payer_user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    payee_user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    amount = Column(Float, nullable=False)
    payment_mode = Column(String(30), nullable=False) # upi, cash, wallet, bank_transfer
    status = Column(String(30), default="success") # pending, success, failed
    transaction_note = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class Transaction(Base):
    __tablename__ = "transactions"
    
    id = Column(Integer, primary_key=True, index=True)
    wallet_id = Column(Integer, ForeignKey("wallets.id"), nullable=False)
    type = Column(String(30), nullable=False) # credit, debit
    amount = Column(Float, nullable=False)
    balance_after = Column(Float, nullable=False)
    reference_type = Column(String(50), nullable=True) # pickup_sale, wallet_recharge, withdrawal, eco_bonus
    reference_id = Column(Integer, nullable=True)
    description = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    wallet = relationship("Wallet", back_populates="transactions")

# ---------------------------------------------------------------------
# 6. RECYCLER MARKETPLACE & BULK ORDERS
# ---------------------------------------------------------------------
class ScrapMarketplaceListing(Base):
    __tablename__ = "scrap_marketplace_listings"
    
    id = Column(Integer, primary_key=True, index=True)
    seller_collector_id = Column(Integer, ForeignKey("collectors.id"), nullable=False)
    category_id = Column(Integer, ForeignKey("waste_categories.id"), nullable=False)
    available_weight_kg = Column(Float, nullable=False)
    asking_price_per_kg = Column(Float, nullable=False)
    location_hub = Column(String(100), nullable=False)
    quality_grade = Column(String(20), default="Grade A")
    status = Column(String(30), default="available") # available, reserved, sold
    created_at = Column(DateTime, default=datetime.utcnow)
    
    seller_collector = relationship("Collector", back_populates="marketplace_listings")
    category = relationship("WasteCategory", back_populates="marketplace_listings")
    orders = relationship("RecyclerOrder", back_populates="listing")

class RecyclerOrder(Base):
    __tablename__ = "recycler_orders"
    
    id = Column(Integer, primary_key=True, index=True)
    order_reference = Column(String(30), unique=True, nullable=False)
    recycler_id = Column(Integer, ForeignKey("recyclers.id"), nullable=False)
    listing_id = Column(Integer, ForeignKey("scrap_marketplace_listings.id"), nullable=False)
    quantity_kg = Column(Float, nullable=False)
    total_amount = Column(Float, nullable=False)
    status = Column(String(30), default="confirmed") # confirmed, in_transit, delivered, processed
    transport_tracking_id = Column(String(50), nullable=True)
    delivery_date = Column(Date, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    recycler = relationship("Recycler", back_populates="orders")
    listing = relationship("ScrapMarketplaceListing", back_populates="orders")

class RecyclingBatch(Base):
    __tablename__ = "recycling_batches"
    
    id = Column(Integer, primary_key=True, index=True)
    batch_number = Column(String(50), unique=True, nullable=False)
    recycler_id = Column(Integer, ForeignKey("recyclers.id"), nullable=False)
    order_id = Column(Integer, ForeignKey("recycler_orders.id"), nullable=True)
    material_type = Column(String(80), nullable=False)
    input_weight_tonnes = Column(Float, nullable=False)
    output_weight_tonnes = Column(Float, nullable=False)
    processing_stage = Column(String(50), default="Sorted") # Sorted, Baled, Shredded, Granulated, Recycled Flakes
    carbon_credits_earned = Column(Float, default=0.0)
    started_at = Column(DateTime, default=datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)
    
    recycler = relationship("Recycler", back_populates="batches")

# ---------------------------------------------------------------------
# 7. REWARD POINTS, BADGES & LEADERBOARD
# ---------------------------------------------------------------------
class RewardPoint(Base):
    __tablename__ = "reward_points"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    points = Column(Integer, nullable=False)
    event_type = Column(String(50), nullable=False)
    reference_id = Column(Integer, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    user = relationship("User", back_populates="reward_points_history")

class Badge(Base):
    __tablename__ = "badges"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False)
    code = Column(String(50), unique=True, nullable=False)
    description = Column(Text, nullable=True)
    icon_name = Column(String(50), default="Award")
    required_kg = Column(Float, nullable=False)
    bonus_points = Column(Integer, default=100)

class UserBadge(Base):
    __tablename__ = "user_badges"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    badge_id = Column(Integer, ForeignKey("badges.id"), nullable=False)
    unlocked_at = Column(DateTime, default=datetime.utcnow)
    
    user = relationship("User", back_populates="badges")
    badge = relationship("Badge")

class Coupon(Base):
    __tablename__ = "coupons"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(150), nullable=False)
    code = Column(String(50), unique=True, nullable=False)
    brand_partner = Column(String(100), nullable=False)
    discount_text = Column(String(100), nullable=False)
    points_required = Column(Integer, nullable=False)
    expiry_date = Column(Date, nullable=True)
    is_active = Column(Boolean, default=True)

class Certificate(Base):
    __tablename__ = "certificates"
    
    id = Column(Integer, primary_key=True, index=True)
    certificate_number = Column(String(50), unique=True, nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String(150), nullable=False)
    total_kg_certified = Column(Float, nullable=False)
    carbon_saved_certified = Column(Float, nullable=False)
    trees_saved_equivalent = Column(Float, nullable=False)
    qr_verification_code = Column(String(100), nullable=False)
    issue_date = Column(Date, nullable=False)
    pdf_url = Column(String(255), nullable=True)
    
    user = relationship("User", back_populates="certificates")

# ---------------------------------------------------------------------
# 8. COMPLAINTS & FEEDBACK
# ---------------------------------------------------------------------
class Complaint(Base):
    __tablename__ = "complaints"
    
    id = Column(Integer, primary_key=True, index=True)
    complaint_ticket = Column(String(30), unique=True, nullable=False)
    citizen_id = Column(Integer, ForeignKey("citizens.id"), nullable=False)
    collector_id = Column(Integer, ForeignKey("collectors.id"), nullable=True)
    pickup_id = Column(Integer, ForeignKey("pickup_requests.id"), nullable=True)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=False)
    category = Column(String(50), default="Service Quality")
    status = Column(String(30), default="pending") # pending, in_progress, resolved, closed
    priority = Column(String(20), default="medium") # low, medium, high, urgent
    resolved_by_admin_id = Column(Integer, ForeignKey("government_admins.id"), nullable=True)
    resolution_notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    citizen = relationship("Citizen", back_populates="complaints")
    replies = relationship("ComplaintReply", back_populates="complaint", cascade="all, delete-orphan")

class ComplaintReply(Base):
    __tablename__ = "complaint_replies"
    
    id = Column(Integer, primary_key=True, index=True)
    complaint_id = Column(Integer, ForeignKey("complaints.id"), nullable=False)
    author_user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    message = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    complaint = relationship("Complaint", back_populates="replies")
    author = relationship("User")

class Feedback(Base):
    __tablename__ = "feedback"
    
    id = Column(Integer, primary_key=True, index=True)
    pickup_id = Column(Integer, ForeignKey("pickup_requests.id"), unique=True, nullable=False)
    citizen_id = Column(Integer, ForeignKey("citizens.id"), nullable=False)
    collector_id = Column(Integer, ForeignKey("collectors.id"), nullable=False)
    rating = Column(Integer, nullable=False)
    review = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    pickup = relationship("PickupRequest", back_populates="feedback")

# ---------------------------------------------------------------------
# 9. NOTIFICATIONS, AI PREDICTIONS & GEO TRACKING
# ---------------------------------------------------------------------
class Notification(Base):
    __tablename__ = "notifications"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String(150), nullable=False)
    message = Column(Text, nullable=False)
    type = Column(String(50), default="general")
    link_url = Column(String(255), nullable=True)
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    user = relationship("User", back_populates="notifications")

class AIPrediction(Base):
    __tablename__ = "ai_predictions"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    image_url = Column(String(255), nullable=True)
    predicted_category = Column(String(80), nullable=False)
    confidence_score = Column(Float, nullable=False)
    estimated_weight_kg = Column(Float, nullable=False)
    estimated_market_price = Column(Float, nullable=False)
    recyclability_percentage = Column(Float, nullable=False)
    hazard_detected = Column(Boolean, default=False)
    hazard_type = Column(String(100), nullable=True)
    ai_suggestions = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    user = relationship("User", back_populates="ai_predictions")

class CollectorLocation(Base):
    __tablename__ = "collector_locations"
    
    id = Column(Integer, primary_key=True, index=True)
    collector_id = Column(Integer, ForeignKey("collectors.id"), nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    heading = Column(Float, default=0.0)
    speed_kmh = Column(Float, default=0.0)
    timestamp = Column(DateTime, default=datetime.utcnow)
    
    collector = relationship("Collector", back_populates="location_logs")

# ---------------------------------------------------------------------
# 10. SYSTEM GOVERNANCE, CAMPAIGNS & AUDIT
# ---------------------------------------------------------------------
class Campaign(Base):
    __tablename__ = "campaigns"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    banner_url = Column(String(255), nullable=True)
    ward = Column(String(50), default="All Wards")
    description = Column(Text, nullable=False)
    start_date = Column(Date, nullable=False)
    end_date = Column(Date, nullable=False)
    reward_multiplier = Column(Float, default=1.5)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class OTPVerification(Base):
    __tablename__ = "otp_verifications"
    
    id = Column(Integer, primary_key=True, index=True)
    phone_or_email = Column(String(150), nullable=False)
    otp_code = Column(String(10), nullable=False)
    purpose = Column(String(50), default="registration")
    is_consumed = Column(Boolean, default=False)
    expires_at = Column(DateTime, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

class AuditLog(Base):
    __tablename__ = "audit_logs"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, nullable=True)
    action = Column(String(100), nullable=False)
    entity_name = Column(String(80), nullable=True)
    entity_id = Column(Integer, nullable=True)
    ip_address = Column(String(45), nullable=True)
    details = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class SystemSetting(Base):
    __tablename__ = "system_settings"
    
    id = Column(Integer, primary_key=True, index=True)
    setting_key = Column(String(100), unique=True, nullable=False)
    setting_value = Column(Text, nullable=False)
    description = Column(String(255), nullable=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
