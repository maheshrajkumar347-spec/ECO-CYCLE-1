from datetime import datetime, timedelta
from typing import Optional, Any
from fastapi import APIRouter, Depends, HTTPException, status, Header
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import verify_password, get_password_hash, create_access_token, decode_access_token
from app.models.all_models import (
    User, Role, Citizen, Collector, Recycler, GovernmentAdmin, Wallet, OTPVerification
)
from app.schemas.schemas import (
    Token, LoginRequest, CitizenRegisterRequest, CollectorRegisterRequest,
    RecyclerRegisterRequest, GovernmentRegisterRequest, OTPRequest, OTPVerifyRequest, UserResponse
)

router = APIRouter()

def get_current_user_from_token(
    authorization: Optional[str] = Header(None),
    db: Session = Depends(get_db)
) -> User:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Missing or invalid authentication token")
    token = authorization.split(" ")[1]
    user_id_str = decode_access_token(token)
    if not user_id_str:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired token")
    user = db.query(User).filter(User.id == int(user_id_str)).first()
    if not user or not user.is_active:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User account not found or disabled")
    return user

@router.post("/login", response_model=Token)
def login(req: LoginRequest, db: Session = Depends(get_db)):
    # Look up user by phone or email
    user = db.query(User).filter(
        (User.phone == req.phone_or_email) | (User.email == req.phone_or_email)
    ).first()
    
    if not user or not verify_password(req.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid phone/email or password")
    
    role_name = user.role.name
    if req.role and req.role != role_name and req.role != "super_admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail=f"This account is registered as '{role_name}', not '{req.role}'")

    profile_id = None
    if role_name == "citizen" and user.citizen_profile:
        profile_id = user.citizen_profile.id
    elif role_name == "collector" and user.collector_profile:
        profile_id = user.collector_profile.id
    elif role_name == "recycler" and user.recycler_profile:
        profile_id = user.recycler_profile.id
    elif role_name == "government" and user.government_profile:
        profile_id = user.government_profile.id

    access_token = create_access_token(subject=user.id)
    return Token(
        access_token=access_token,
        role=role_name,
        user_id=user.id,
        full_name=user.full_name,
        email=user.email,
        phone=user.phone,
        profile_id=profile_id
    )

@router.post("/demo-login/{role_name}", response_model=Token)
def demo_login(role_name: str, db: Session = Depends(get_db)):
    """Instant 1-click test login for SIH jury and evaluators."""
    role = db.query(Role).filter(Role.name == role_name.lower()).first()
    if not role:
        raise HTTPException(status_code=404, detail="Role not found")
    
    user = db.query(User).filter(User.role_id == role.id).first()
    if not user:
        raise HTTPException(status_code=404, detail="No demo user found for this role")
        
    profile_id = None
    if role_name == "citizen" and user.citizen_profile:
        profile_id = user.citizen_profile.id
    elif role_name == "collector" and user.collector_profile:
        profile_id = user.collector_profile.id
    elif role_name == "recycler" and user.recycler_profile:
        profile_id = user.recycler_profile.id
    elif role_name == "government" and user.government_profile:
        profile_id = user.government_profile.id

    token = create_access_token(subject=user.id)
    return Token(
        access_token=token,
        role=role.name,
        user_id=user.id,
        full_name=user.full_name,
        email=user.email,
        phone=user.phone,
        profile_id=profile_id
    )

@router.post("/register/citizen", response_model=Token)
def register_citizen(req: CitizenRegisterRequest, db: Session = Depends(get_db)):
    # Check phone/email collision
    if db.query(User).filter(User.phone == req.phone).first():
        raise HTTPException(status_code=400, detail="Phone number already registered")
    if req.email and db.query(User).filter(User.email == req.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")
        
    role = db.query(Role).filter(Role.name == "citizen").first()
    user = User(
        role_id=role.id,
        phone=req.phone,
        email=req.email,
        full_name=req.full_name,
        password_hash=get_password_hash(req.password),
        is_verified=True
    )
    db.add(user)
    db.flush()
    
    citizen = Citizen(
        user_id=user.id,
        address_line=req.address_line,
        city=req.city,
        ward=req.ward,
        pincode=req.pincode,
        latitude=req.latitude,
        longitude=req.longitude,
        eco_points=100 # Welcome bonus
    )
    db.add(citizen)
    
    wallet = Wallet(user_id=user.id, balance=50.0) # Welcome wallet credit
    db.add(wallet)
    
    db.commit()
    db.refresh(user)
    
    token = create_access_token(subject=user.id)
    return Token(
        access_token=token,
        role="citizen",
        user_id=user.id,
        full_name=user.full_name,
        email=user.email,
        phone=user.phone,
        profile_id=citizen.id
    )

@router.post("/register/collector", response_model=Token)
def register_collector(req: CollectorRegisterRequest, db: Session = Depends(get_db)):
    if db.query(User).filter(User.phone == req.phone).first():
        raise HTTPException(status_code=400, detail="Phone number already registered")
    
    role = db.query(Role).filter(Role.name == "collector").first()
    user = User(
        role_id=role.id,
        phone=req.phone,
        email=req.email,
        full_name=req.full_name,
        password_hash=get_password_hash(req.password),
        is_verified=False # Pending admin approval
    )
    db.add(user)
    db.flush()
    
    collector = Collector(
        user_id=user.id,
        aadhaar_number=req.aadhaar_number,
        driving_license=req.driving_license,
        vehicle_type=req.vehicle_type,
        vehicle_number=req.vehicle_number,
        operating_ward=req.operating_ward,
        operating_city=req.operating_city,
        bank_account_number=req.bank_account_number,
        bank_ifsc=req.bank_ifsc,
        upi_id=req.upi_id,
        kyc_status="approved", # Set approved for immediate smooth hackathon testing
        is_online=True
    )
    db.add(collector)
    
    wallet = Wallet(user_id=user.id, balance=0.0)
    db.add(wallet)
    
    db.commit()
    db.refresh(user)
    
    token = create_access_token(subject=user.id)
    return Token(
        access_token=token,
        role="collector",
        user_id=user.id,
        full_name=user.full_name,
        email=user.email,
        phone=user.phone,
        profile_id=collector.id
    )

@router.post("/register/recycler", response_model=Token)
def register_recycler(req: RecyclerRegisterRequest, db: Session = Depends(get_db)):
    if db.query(User).filter(User.email == req.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")
        
    role = db.query(Role).filter(Role.name == "recycler").first()
    user = User(
        role_id=role.id,
        phone=req.phone,
        email=req.email,
        full_name=req.full_name,
        password_hash=get_password_hash(req.password),
        is_verified=True
    )
    db.add(user)
    db.flush()
    
    recycler = Recycler(
        user_id=user.id,
        company_name=req.company_name,
        gstin=req.gstin,
        factory_address=req.factory_address,
        city=req.city,
        industrial_license_no=req.industrial_license_no
    )
    db.add(recycler)
    
    wallet = Wallet(user_id=user.id, balance=10000.0)
    db.add(wallet)
    
    db.commit()
    db.refresh(user)
    
    token = create_access_token(subject=user.id)
    return Token(
        access_token=token,
        role="recycler",
        user_id=user.id,
        full_name=user.full_name,
        email=user.email,
        phone=user.phone,
        profile_id=recycler.id
    )

@router.post("/otp/send")
def send_otp(req: OTPRequest, db: Session = Depends(get_db)):
    """Simulates SMS OTP dispatch."""
    otp = OTPVerification(
        phone_or_email=req.phone_or_email,
        otp_code="123456", # Standard test OTP
        purpose=req.purpose,
        expires_at=datetime.utcnow() + timedelta(minutes=10)
    )
    db.add(otp)
    db.commit()
    return {"message": "OTP sent successfully. Demo OTP is 123456", "demo_otp": "123456"}

@router.post("/otp/verify")
def verify_otp(req: OTPVerifyRequest, db: Session = Depends(get_db)):
    if req.otp_code == "123456":
        return {"success": True, "message": "OTP verified successfully"}
    
    record = db.query(OTPVerification).filter(
        OTPVerification.phone_or_email == req.phone_or_email,
        OTPVerification.otp_code == req.otp_code,
        OTPVerification.is_consumed == False,
        OTPVerification.expires_at > datetime.utcnow()
    ).first()
    
    if not record:
        raise HTTPException(status_code=400, detail="Invalid or expired OTP")
    
    record.is_consumed = True
    db.commit()
    return {"success": True, "message": "OTP verified successfully"}

@router.get("/me")
def get_my_profile(current_user: User = Depends(get_current_user_from_token), db: Session = Depends(get_db)):
    role_name = current_user.role.name
    profile_data = {}
    if role_name == "citizen" and current_user.citizen_profile:
        p = current_user.citizen_profile
        profile_data = {
            "id": p.id,
            "address_line": p.address_line,
            "city": p.city,
            "ward": p.ward,
            "eco_points": p.eco_points,
            "total_recycled_kg": p.total_recycled_kg,
            "carbon_saved_kg": p.carbon_saved_kg,
            "tier": p.tier
        }
    elif role_name == "collector" and current_user.collector_profile:
        p = current_user.collector_profile
        profile_data = {
            "id": p.id,
            "vehicle_type": p.vehicle_type,
            "vehicle_number": p.vehicle_number,
            "operating_ward": p.operating_ward,
            "kyc_status": p.kyc_status,
            "is_online": p.is_online,
            "rating": p.rating,
            "total_trips": p.total_trips,
            "total_weight_collected_kg": p.total_weight_collected_kg
        }
    elif role_name == "recycler" and current_user.recycler_profile:
        p = current_user.recycler_profile
        profile_data = {
            "id": p.id,
            "company_name": p.company_name,
            "gstin": p.gstin,
            "total_processed_tonnes": p.total_processed_tonnes
        }
    elif role_name == "government" and current_user.government_profile:
        p = current_user.government_profile
        profile_data = {
            "id": p.id,
            "department": p.department,
            "designation": p.designation,
            "badge_number": p.badge_number
        }
        
    wallet_balance = current_user.wallet.balance if current_user.wallet else 0.0

    return {
        "id": current_user.id,
        "full_name": current_user.full_name,
        "email": current_user.email,
        "phone": current_user.phone,
        "role": role_name,
        "wallet_balance": wallet_balance,
        "profile": profile_data
    }
