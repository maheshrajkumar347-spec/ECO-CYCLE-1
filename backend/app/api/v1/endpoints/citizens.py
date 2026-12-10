from datetime import datetime
from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.all_models import (
    User, Citizen, PickupRequest, WasteCategory, Certificate, Badge, UserBadge, Wallet, Transaction
)
from app.api.v1.endpoints.auth import get_current_user_from_token
from app.schemas.schemas import CertificateResponse

router = APIRouter()

@router.get("/dashboard-stats")
def get_citizen_stats(
    user: User = Depends(get_current_user_from_token),
    db: Session = Depends(get_db)
):
    citizen = db.query(Citizen).filter(Citizen.user_id == user.id).first()
    if not citizen:
        raise HTTPException(status_code=404, detail="Citizen profile not found")
        
    upcoming_count = db.query(PickupRequest).filter(
        PickupRequest.citizen_id == citizen.id,
        PickupRequest.status.in_(["pending", "accepted", "on_the_way", "arrived", "collecting"])
    ).count()
    
    completed_count = db.query(PickupRequest).filter(
        PickupRequest.citizen_id == citizen.id,
        PickupRequest.status == "completed"
    ).count()
    
    wallet_balance = user.wallet.balance if user.wallet else 0.0
    
    # Calculate trees equivalent
    trees_saved = round(citizen.carbon_saved_kg / 20.0, 2)
    
    # Recent pickups
    recent_pickups = db.query(PickupRequest).filter(
        PickupRequest.citizen_id == citizen.id
    ).order_by(PickupRequest.created_at.desc()).limit(5).all()
    
    pickups_data = []
    for p in recent_pickups:
        pickups_data.append({
            "id": p.id,
            "booking_reference": p.booking_reference,
            "category_name": p.category.name if p.category else "Scrap",
            "status": p.status,
            "estimated_weight_kg": p.estimated_weight_kg,
            "actual_weight_kg": p.actual_weight_kg,
            "final_amount": p.final_amount or p.estimated_amount,
            "pickup_date": str(p.pickup_date),
            "pickup_time_slot": p.pickup_time_slot,
            "collector_name": p.collector.user.full_name if p.collector else None
        })
        
    return {
        "citizen_name": user.full_name,
        "ward": citizen.ward,
        "tier": citizen.tier,
        "eco_points": citizen.eco_points,
        "total_recycled_kg": citizen.total_recycled_kg,
        "carbon_saved_kg": citizen.carbon_saved_kg,
        "trees_saved_equivalent": trees_saved,
        "wallet_balance": wallet_balance,
        "upcoming_pickups": upcoming_count,
        "completed_pickups": completed_count,
        "recent_pickups": pickups_data
    }

@router.get("/certificates")
def get_certificates(
    user: User = Depends(get_current_user_from_token),
    db: Session = Depends(get_db)
):
    certs = db.query(Certificate).filter(Certificate.user_id == user.id).all()
    if not certs:
        # Create a default certificate if citizen has recycled scrap
        citizen = user.citizen_profile
        if citizen and citizen.total_recycled_kg > 0:
            new_cert = Certificate(
                certificate_number=f"CERT-KC-2026-{user.id:04d}",
                user_id=user.id,
                title="Official Green Citizen Certificate of Appreciation",
                total_kg_certified=citizen.total_recycled_kg,
                carbon_saved_certified=citizen.carbon_saved_kg,
                trees_saved_equivalent=round(citizen.carbon_saved_kg / 20.0, 2),
                qr_verification_code=f"VERIFY-KC-{user.id}-{int(datetime.utcnow().timestamp())}",
                issue_date=datetime.utcnow().date()
            )
            db.add(new_cert)
            db.commit()
            certs = [new_cert]
            
    return [{
        "id": c.id,
        "certificate_number": c.certificate_number,
        "citizen_name": user.full_name,
        "title": c.title,
        "total_kg_certified": c.total_kg_certified,
        "carbon_saved_certified": c.carbon_saved_certified,
        "trees_saved_equivalent": c.trees_saved_equivalent,
        "qr_verification_code": c.qr_verification_code,
        "issue_date": str(c.issue_date)
    } for c in certs]

@router.get("/wallet")
def get_citizen_wallet(
    user: User = Depends(get_current_user_from_token),
    db: Session = Depends(get_db)
):
    wallet = user.wallet
    if not wallet:
        wallet = Wallet(user_id=user.id, balance=0.0)
        db.add(wallet)
        db.commit()
        
    transactions = db.query(Transaction).filter(
        Transaction.wallet_id == wallet.id
    ).order_by(Transaction.created_at.desc()).limit(15).all()
    
    return {
        "balance": wallet.balance,
        "total_earned": wallet.total_earned,
        "total_withdrawn": wallet.total_withdrawn,
        "transactions": [{
            "id": t.id,
            "type": t.type,
            "amount": t.amount,
            "balance_after": t.balance_after,
            "description": t.description,
            "created_at": t.created_at.strftime("%Y-%m-%d %H:%M")
        } for t in transactions]
    }
