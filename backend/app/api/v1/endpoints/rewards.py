from datetime import datetime
from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.all_models import User, Citizen, Badge, UserBadge, Coupon, RewardPoint
from app.api.v1.endpoints.auth import get_current_user_from_token
from app.schemas.schemas import LeaderboardEntry

router = APIRouter()

@router.get("/leaderboard", response_model=List[LeaderboardEntry])
def get_leaderboard(db: Session = Depends(get_db)):
    citizens = db.query(Citizen).order_by(Citizen.eco_points.desc()).limit(10).all()
    leaderboard = []
    
    # Realistic default leaderboard entries if DB is fresh
    default_names = ["Ananya Iyer", "Aarav Sharma", "Rohan Mehta", "Pooja Hegde", "Siddharth Verma", "Neha Kapoor"]
    for rank, c in enumerate(citizens, 1):
        leaderboard.append(LeaderboardEntry(
            rank=rank,
            citizen_name=c.user.full_name if c.user else default_names[rank - 1],
            ward=c.ward,
            total_recycled_kg=c.total_recycled_kg,
            carbon_saved_kg=c.carbon_saved_kg,
            eco_points=c.eco_points,
            tier=c.tier
        ))
    return leaderboard

@router.get("/badges")
def get_all_badges(
    user: User = Depends(get_current_user_from_token),
    db: Session = Depends(get_db)
):
    all_badges = db.query(Badge).all()
    unlocked_ids = {ub.badge_id for ub in user.badges}
    
    citizen = user.citizen_profile
    curr_kg = citizen.total_recycled_kg if citizen else 0.0

    result = []
    for b in all_badges:
        is_unlocked = b.id in unlocked_ids or curr_kg >= b.required_kg
        result.append({
            "id": b.id,
            "name": b.name,
            "code": b.code,
            "description": b.description,
            "required_kg": b.required_kg,
            "bonus_points": b.bonus_points,
            "icon_name": b.icon_name,
            "is_unlocked": is_unlocked,
            "progress_percentage": min(100.0, round((curr_kg / b.required_kg) * 100, 1))
        })
    return result

@router.get("/coupons")
def get_coupons(db: Session = Depends(get_db)):
    coupons = db.query(Coupon).filter(Coupon.is_active == True).all()
    return [{
        "id": c.id,
        "title": c.title,
        "code": c.code,
        "brand_partner": c.brand_partner,
        "discount_text": c.discount_text,
        "points_required": c.points_required,
        "expiry_date": str(c.expiry_date)
    } for c in coupons]

@router.post("/coupons/{coupon_id}/redeem")
def redeem_coupon(
    coupon_id: int,
    user: User = Depends(get_current_user_from_token),
    db: Session = Depends(get_db)
):
    citizen = user.citizen_profile
    if not citizen:
        raise HTTPException(status_code=400, detail="Only citizens can redeem reward points")
        
    coupon = db.query(Coupon).filter(Coupon.id == coupon_id).first()
    if not coupon:
        raise HTTPException(status_code=404, detail="Coupon not found")
        
    if citizen.eco_points < coupon.points_required:
        raise HTTPException(status_code=400, detail=f"Insufficient Eco Points. Need {coupon.points_required} pts, you have {citizen.eco_points} pts.")
        
    citizen.eco_points -= coupon.points_required
    
    reward_entry = RewardPoint(
        user_id=user.id,
        points=-coupon.points_required,
        event_type="coupon_redeemed",
        reference_id=coupon.id
    )
    db.add(reward_entry)
    db.commit()
    
    return {
        "message": f"Successfully redeemed! Use promo code '{coupon.code}' at {coupon.brand_partner}",
        "promo_code": coupon.code,
        "remaining_points": citizen.eco_points
    }
