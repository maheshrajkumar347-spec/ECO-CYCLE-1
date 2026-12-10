from datetime import datetime, date
from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.all_models import (
    User, Collector, PickupRequest, PickupHistory, Wallet, Transaction, CollectorLocation
)
from app.api.v1.endpoints.auth import get_current_user_from_token
from app.schemas.schemas import PickupResponse, PayoutRequest
from app.api.v1.endpoints.pickups import _build_pickup_response
from app.services.matching_service import haversine_distance

router = APIRouter()

@router.get("/dashboard-stats")
def get_collector_stats(
    user: User = Depends(get_current_user_from_token),
    db: Session = Depends(get_db)
):
    collector = db.query(Collector).filter(Collector.user_id == user.id).first()
    if not collector:
        raise HTTPException(status_code=404, detail="Collector profile not found")
        
    today = datetime.utcnow().date()
    
    today_jobs_count = db.query(PickupRequest).filter(
        PickupRequest.collector_id == collector.id,
        PickupRequest.pickup_date == today
    ).count()
    
    pending_jobs_count = db.query(PickupRequest).filter(
        PickupRequest.collector_id == collector.id,
        PickupRequest.status.in_(["accepted", "on_the_way", "arrived", "collecting"])
    ).count()
    
    completed_jobs_count = db.query(PickupRequest).filter(
        PickupRequest.collector_id == collector.id,
        PickupRequest.status == "completed"
    ).count()
    
    wallet_balance = user.wallet.balance if user.wallet else 0.0
    total_earned = user.wallet.total_earned if user.wallet else 0.0
    
    # Calculate today's earnings
    today_txns = db.query(Transaction).join(Wallet).filter(
        Wallet.user_id == user.id,
        Transaction.type == "credit",
        Transaction.created_at >= datetime.utcnow().replace(hour=0, minute=0, second=0)
    ).all()
    today_earnings = sum(t.amount for t in today_txns)
    
    # Active jobs
    active_pickups = db.query(PickupRequest).filter(
        PickupRequest.collector_id == collector.id,
        PickupRequest.status.in_(["accepted", "on_the_way", "arrived", "collecting"])
    ).order_by(PickupRequest.created_at.desc()).all()

    return {
        "collector_name": user.full_name,
        "operating_ward": collector.operating_ward,
        "vehicle_type": collector.vehicle_type,
        "vehicle_number": collector.vehicle_number,
        "rating": collector.rating,
        "is_online": collector.is_online,
        "kyc_status": collector.kyc_status,
        "today_jobs": today_jobs_count,
        "pending_jobs": pending_jobs_count,
        "completed_jobs": completed_jobs_count,
        "total_weight_collected_kg": collector.total_weight_collected_kg,
        "wallet_balance": wallet_balance,
        "today_earnings": today_earnings,
        "total_earned": total_earned,
        "active_jobs": [_build_pickup_response(p) for p in active_pickups]
    }

@router.get("/available-jobs", response_model=List[PickupResponse])
def get_available_jobs(
    user: User = Depends(get_current_user_from_token),
    db: Session = Depends(get_db)
):
    """Returns unassigned pending pickups within operating reach."""
    collector = db.query(Collector).filter(Collector.user_id == user.id).first()
    
    pending_pickups = db.query(PickupRequest).filter(
        PickupRequest.status == "pending"
    ).order_by(PickupRequest.created_at.desc()).limit(15).all()
    
    return [_build_pickup_response(p) for p in pending_pickups]

@router.post("/jobs/{pickup_id}/accept")
def accept_job(
    pickup_id: int,
    user: User = Depends(get_current_user_from_token),
    db: Session = Depends(get_db)
):
    collector = db.query(Collector).filter(Collector.user_id == user.id).first()
    if not collector:
        raise HTTPException(status_code=400, detail="Only collectors can accept jobs")
        
    pickup = db.query(PickupRequest).filter(PickupRequest.id == pickup_id).first()
    if not pickup:
        raise HTTPException(status_code=404, detail="Pickup not found")
        
    if pickup.status != "pending" and pickup.collector_id != collector.id:
        raise HTTPException(status_code=400, detail="This pickup has already been accepted by another collector")
        
    pickup.collector_id = collector.id
    pickup.status = "accepted"
    
    history = PickupHistory(
        pickup_id=pickup.id,
        status="accepted",
        actor_id=user.id,
        actor_role="collector",
        note=f"Accepted by collector {user.full_name}"
    )
    db.add(history)
    db.commit()
    
    return {"message": "Job accepted successfully", "pickup": _build_pickup_response(pickup)}

@router.post("/jobs/{pickup_id}/reject")
def reject_job(
    pickup_id: int,
    user: User = Depends(get_current_user_from_token),
    db: Session = Depends(get_db)
):
    pickup = db.query(PickupRequest).filter(PickupRequest.id == pickup_id).first()
    if not pickup:
        raise HTTPException(status_code=404, detail="Pickup not found")
        
    pickup.collector_id = None
    pickup.status = "pending"
    db.commit()
    return {"message": "Job released back to open pool"}

@router.post("/toggle-online")
def toggle_online_status(
    user: User = Depends(get_current_user_from_token),
    db: Session = Depends(get_db)
):
    collector = db.query(Collector).filter(Collector.user_id == user.id).first()
    if not collector:
        raise HTTPException(status_code=404, detail="Collector not found")
        
    collector.is_online = not collector.is_online
    db.commit()
    return {"is_online": collector.is_online, "message": f"Status updated to {'Online' if collector.is_online else 'Offline'}"}

@router.post("/update-location")
def update_collector_location(
    latitude: float,
    longitude: float,
    user: User = Depends(get_current_user_from_token),
    db: Session = Depends(get_db)
):
    collector = db.query(Collector).filter(Collector.user_id == user.id).first()
    if not collector:
        raise HTTPException(status_code=404, detail="Collector not found")
        
    collector.current_latitude = latitude
    collector.current_longitude = longitude
    
    loc_log = CollectorLocation(
        collector_id=collector.id,
        latitude=latitude,
        longitude=longitude
    )
    db.add(loc_log)
    db.commit()
    return {"message": "Location updated"}

@router.post("/wallet/payout")
def request_payout(
    req: PayoutRequest,
    user: User = Depends(get_current_user_from_token),
    db: Session = Depends(get_db)
):
    wallet = user.wallet
    if not wallet or wallet.balance < req.amount:
        raise HTTPException(status_code=400, detail="Insufficient wallet balance for withdrawal")
        
    wallet.balance -= req.amount
    wallet.total_withdrawn += req.amount
    
    txn = Transaction(
        wallet_id=wallet.id,
        type="debit",
        amount=req.amount,
        balance_after=wallet.balance,
        reference_type="withdrawal",
        description=f"Instant Payout to UPI/Bank: {req.upi_id_or_bank}"
    )
    db.add(txn)
    db.commit()
    return {"message": f"₹{req.amount:.2f} successfully transferred to {req.upi_id_or_bank}", "new_balance": wallet.balance}
