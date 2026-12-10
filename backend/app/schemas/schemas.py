from datetime import datetime, date
from typing import Optional, List, Any, Dict
from pydantic import BaseModel, EmailStr, Field

# ---------------------------------------------------------------------
# AUTH SCHEMAS
# ---------------------------------------------------------------------
class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str
    user_id: int
    full_name: str
    email: Optional[str] = None
    phone: str
    profile_id: Optional[int] = None

class LoginRequest(BaseModel):
    phone_or_email: str
    password: str
    role: Optional[str] = None # 'citizen', 'collector', 'recycler', 'government', 'super_admin'

class CitizenRegisterRequest(BaseModel):
    full_name: str
    phone: str
    email: Optional[EmailStr] = None
    password: str
    address_line: str
    city: str = "Mumbai"
    ward: str = "Ward-G/North"
    pincode: Optional[str] = "400050"
    latitude: float = 19.0760
    longitude: float = 72.8777

class CollectorRegisterRequest(BaseModel):
    full_name: str
    phone: str
    email: Optional[EmailStr] = None
    password: str
    aadhaar_number: str
    driving_license: Optional[str] = None
    vehicle_type: str = "Three Wheeler (Tempo)"
    vehicle_number: str
    operating_ward: str = "Ward-G/North"
    operating_city: str = "Mumbai"
    bank_account_number: Optional[str] = None
    bank_ifsc: Optional[str] = None
    upi_id: Optional[str] = None

class RecyclerRegisterRequest(BaseModel):
    full_name: str
    phone: str
    email: EmailStr
    password: str
    company_name: str
    gstin: str
    factory_address: str
    city: str = "Mumbai"
    industrial_license_no: str

class GovernmentRegisterRequest(BaseModel):
    full_name: str
    phone: str
    email: EmailStr
    password: str
    department: str = "Solid Waste Management"
    designation: str = "Ward Inspection Officer"
    jurisdiction_ward: str = "Ward-G/North"
    badge_number: str

class OTPRequest(BaseModel):
    phone_or_email: str
    purpose: str = "registration"

class OTPVerifyRequest(BaseModel):
    phone_or_email: str
    otp_code: str
    purpose: str = "registration"

class UserResponse(BaseModel):
    id: int
    role: str
    full_name: str
    email: Optional[str]
    phone: str
    is_active: bool
    is_verified: bool
    avatar_url: Optional[str] = None
    profile: Optional[Dict[str, Any]] = None
    created_at: datetime

    class Config:
        from_attributes = True

# ---------------------------------------------------------------------
# WASTE & PICKUP SCHEMAS
# ---------------------------------------------------------------------
class WasteCategoryResponse(BaseModel):
    id: int
    name: str
    category_code: str
    description: Optional[str]
    base_price_per_kg: float
    carbon_factor_kg_per_kg: float
    icon_name: Optional[str]
    is_active: bool

    class Config:
        from_attributes = True

class WasteItemResponse(BaseModel):
    id: int
    category_id: int
    item_name: str
    min_price_per_kg: float
    max_price_per_kg: float
    recycling_instructions: Optional[str]

    class Config:
        from_attributes = True

class PickupCreateRequest(BaseModel):
    category_id: int
    estimated_weight_kg: float
    pickup_date: date
    pickup_time_slot: str
    pickup_address: str
    pickup_latitude: float
    pickup_longitude: float
    additional_notes: Optional[str] = None
    payment_mode: str = "upi"
    before_photo_url: Optional[str] = None

class PickupStatusUpdateRequest(BaseModel):
    status: str # 'accepted', 'on_the_way', 'arrived', 'collecting', 'completed', 'cancelled'
    collector_latitude: Optional[float] = None
    collector_longitude: Optional[float] = None
    note: Optional[str] = None

class PickupCompleteRequest(BaseModel):
    actual_weight_kg: float
    final_amount: float
    payment_mode: str = "upi"
    after_photo_url: Optional[str] = None
    digital_receipt_number: Optional[str] = None

class PickupResponse(BaseModel):
    id: int
    booking_reference: str
    citizen_id: int
    collector_id: Optional[int]
    category_id: int
    category_name: Optional[str] = None
    status: str
    estimated_weight_kg: float
    actual_weight_kg: Optional[float]
    estimated_amount: float
    final_amount: float
    carbon_saved_kg: float
    eco_points_awarded: int
    pickup_date: date
    pickup_time_slot: str
    pickup_address: str
    pickup_latitude: float
    pickup_longitude: float
    additional_notes: Optional[str]
    before_photo_url: Optional[str]
    after_photo_url: Optional[str]
    digital_receipt_number: Optional[str]
    payment_mode: str
    payment_status: str
    started_at: Optional[datetime]
    completed_at: Optional[datetime]
    created_at: datetime
    citizen_name: Optional[str] = None
    citizen_phone: Optional[str] = None
    collector_name: Optional[str] = None
    collector_phone: Optional[str] = None
    collector_vehicle: Optional[str] = None
    collector_latitude: Optional[float] = None
    collector_longitude: Optional[float] = None
    collector_rating: Optional[float] = None

    class Config:
        from_attributes = True

# ---------------------------------------------------------------------
# AI SCHEMAS
# ---------------------------------------------------------------------
class AIAnalysisResponse(BaseModel):
    predicted_category: str
    category_code: str
    category_id: int
    confidence_score: float
    estimated_weight_kg: float
    estimated_market_price: float
    recyclability_percentage: float
    carbon_factor: float
    estimated_co2_saved_kg: float
    hazard_detected: bool
    hazard_type: Optional[str] = None
    ai_suggestions: str
    item_breakdown: List[Dict[str, Any]] = []

# ---------------------------------------------------------------------
# MARKETPLACE & RECYCLER SCHEMAS
# ---------------------------------------------------------------------
class MarketplaceListingCreate(BaseModel):
    category_id: int
    available_weight_kg: float
    asking_price_per_kg: float
    location_hub: str
    quality_grade: str = "Grade A"

class MarketplaceListingResponse(BaseModel):
    id: int
    seller_collector_id: int
    seller_name: Optional[str] = None
    seller_phone: Optional[str] = None
    category_id: int
    category_name: Optional[str] = None
    available_weight_kg: float
    asking_price_per_kg: float
    total_batch_value: float
    location_hub: str
    quality_grade: str
    status: str
    created_at: datetime

    class Config:
        from_attributes = True

class RecyclerOrderCreate(BaseModel):
    listing_id: int
    quantity_kg: float
    transport_notes: Optional[str] = None

class RecyclingBatchUpdate(BaseModel):
    processing_stage: str # 'Sorted', 'Baled', 'Shredded', 'Granulated', 'Recycled Flakes'
    output_weight_tonnes: Optional[float] = None

# ---------------------------------------------------------------------
# COMPLAINTS & FEEDBACK SCHEMAS
# ---------------------------------------------------------------------
class ComplaintCreate(BaseModel):
    pickup_id: Optional[int] = None
    collector_id: Optional[int] = None
    title: str
    description: str
    category: str = "Service Quality"
    priority: str = "medium"

class ComplaintReplyCreate(BaseModel):
    message: str

class ComplaintResponse(BaseModel):
    id: int
    complaint_ticket: str
    citizen_id: int
    citizen_name: Optional[str] = None
    collector_id: Optional[int]
    collector_name: Optional[str] = None
    pickup_id: Optional[int]
    title: str
    description: str
    category: str
    status: str
    priority: str
    resolution_notes: Optional[str]
    created_at: datetime
    replies: List[Dict[str, Any]] = []

    class Config:
        from_attributes = True

class FeedbackCreate(BaseModel):
    pickup_id: int
    rating: int = Field(ge=1, le=5)
    review: Optional[str] = None

# ---------------------------------------------------------------------
# REWARDS, WALLET & NOTIFICATIONS
# ---------------------------------------------------------------------
class WalletResponse(BaseModel):
    balance: float
    frozen_balance: float
    total_earned: float
    total_withdrawn: float
    transactions: List[Dict[str, Any]] = []

class PayoutRequest(BaseModel):
    amount: float
    payout_mode: str = "upi" # upi, bank_transfer
    upi_id_or_bank: str

class NotificationResponse(BaseModel):
    id: int
    title: str
    message: str
    type: str
    link_url: Optional[str]
    is_read: bool
    created_at: datetime

    class Config:
        from_attributes = True

class LeaderboardEntry(BaseModel):
    rank: int
    citizen_name: str
    ward: str
    total_recycled_kg: float
    carbon_saved_kg: float
    eco_points: int
    tier: str

class CertificateResponse(BaseModel):
    id: int
    certificate_number: str
    citizen_name: str
    title: str
    total_kg_certified: float
    carbon_saved_certified: float
    trees_saved_equivalent: float
    qr_verification_code: str
    issue_date: date
