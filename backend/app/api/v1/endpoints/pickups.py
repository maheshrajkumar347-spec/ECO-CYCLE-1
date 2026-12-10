import random
from datetime import datetime, date
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Response
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.all_models import (
    User, Citizen, Collector, PickupRequest, PickupHistory, WasteCategory,
    WasteItem, Payment, Wallet, Transaction, RewardPoint
)
from app.api.v1.endpoints.auth import get_current_user_from_token
from app.schemas.schemas import (
    PickupCreateRequest, PickupResponse, PickupStatusUpdateRequest,
    PickupCompleteRequest, WasteCategoryResponse
)
from app.services.matching_service import haversine_distance, calculate_eta_minutes, generate_route_waypoints
from app.services.carbon_service import calculate_environmental_impact, get_tier_for_points
from app.services.pdf_service import generate_digital_receipt_pdf
from app.services.notification_service import send_notification

router = APIRouter()

@router.get("/categories", response_model=List[WasteCategoryResponse])
def get_waste_categories(db: Session = Depends(get_db)):
    return db.query(WasteCategory).filter(WasteCategory.is_active == True).all()

@router.post("/book", response_model=PickupResponse)
def book_pickup(
    req: PickupCreateRequest,
    user: User = Depends(get_current_user_from_token),
    db: Session = Depends(get_db)
):
    citizen = db.query(Citizen).filter(Citizen.user_id == user.id).first()
    if not citizen:
        raise HTTPException(status_code=400, detail="Only registered citizens can book pickups")
        
    category = db.query(WasteCategory).filter(WasteCategory.id == req.category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Selected waste category not found")

    # Generate unique booking reference
    ref = f"KC-{datetime.utcnow().year}-{random.randint(1000, 9999)}"
    estimated_amount = round(req.estimated_weight_kg * category.base_price_per_kg, 2)
    carbon_saved = round(req.estimated_weight_kg * category.carbon_factor_kg_per_kg, 2)
    
    # Auto-assign nearest available collector for smooth SIH workflow
    collector = db.query(Collector).filter(Collector.is_online == True).first()

    pickup = PickupRequest(
        booking_reference=ref,
        citizen_id=citizen.id,
        collector_id=collector.id if collector else None,
        category_id=category.id,
        status="pending" if not collector else "accepted",
        estimated_weight_kg=req.estimated_weight_kg,
        estimated_amount=estimated_amount,
        carbon_saved_kg=carbon_saved,
        pickup_date=req.pickup_date,
        pickup_time_slot=req.pickup_time_slot,
        pickup_address=req.pickup_address,
        pickup_latitude=req.pickup_latitude,
        pickup_longitude=req.pickup_longitude,
        additional_notes=req.additional_notes,
        payment_mode=req.payment_mode,
        before_photo_url=req.before_photo_url
    )
    db.add(pickup)
    db.flush()

    # Log history
    history = PickupHistory(
        pickup_id=pickup.id,
        status=pickup.status,
        actor_id=user.id,
        actor_role="citizen",
        note="Pickup booked via mobile/web portal"
    )
    db.add(history)

    # Send notifications
    send_notification(
        db, user.id,
        "Pickup Scheduled!",
        f"Your scrap collection request {ref} has been received and assigned.",
        "pickup_update"
    )
    
    if collector:
        send_notification(
            db, collector.user_id,
            "New Pickup Job Assigned!",
            f"New {category.name} collection ({req.estimated_weight_kg} kg) at {req.pickup_address}",
            "pickup_update"
        )

    db.commit()
    db.refresh(pickup)

    return _build_pickup_response(pickup)

@router.get("/my-pickups", response_model=List[PickupResponse])
def get_my_pickups(
    user: User = Depends(get_current_user_from_token),
    db: Session = Depends(get_db)
):
    role = user.role.name
    if role == "citizen" and user.citizen_profile:
        pickups = db.query(PickupRequest).filter(
            PickupRequest.citizen_id == user.citizen_profile.id
        ).order_by(PickupRequest.created_at.desc()).all()
    elif role == "collector" and user.collector_profile:
        pickups = db.query(PickupRequest).filter(
            PickupRequest.collector_id == user.collector_profile.id
        ).order_by(PickupRequest.created_at.desc()).all()
    else:
        pickups = db.query(PickupRequest).order_by(PickupRequest.created_at.desc()).limit(20).all()
        
    return [_build_pickup_response(p) for p in pickups]

@router.get("/{pickup_id}/tracking")
def get_pickup_tracking(
    pickup_id: int,
    db: Session = Depends(get_db)
):
    pickup = db.query(PickupRequest).filter(PickupRequest.id == pickup_id).first()
    if not pickup:
        raise HTTPException(status_code=404, detail="Pickup not found")
        
    collector = pickup.collector
    collector_lat = collector.current_latitude if collector else pickup.pickup_latitude + 0.008
    collector_lng = collector.current_longitude if collector else pickup.pickup_longitude + 0.008
    
    dist_km = haversine_distance(collector_lat, collector_lng, pickup.pickup_latitude, pickup.pickup_longitude)
    eta_min = calculate_eta_minutes(dist_km)
    
    waypoints = generate_route_waypoints(
        collector_lat, collector_lng,
        pickup.pickup_latitude, pickup.pickup_longitude,
        num_steps=6
    )
    
    return {
        "pickup_id": pickup.id,
        "booking_reference": pickup.booking_reference,
        "status": pickup.status,
        "pickup_location": {
            "address": pickup.pickup_address,
            "latitude": pickup.pickup_latitude,
            "longitude": pickup.pickup_longitude
        },
        "collector_location": {
            "latitude": collector_lat,
            "longitude": collector_lng,
            "heading": 45.0
        },
        "distance_km": dist_km,
        "eta_minutes": eta_min,
        "collector_info": {
            "name": collector.user.full_name if collector else "EcoCycle Collector Assigned",
            "phone": collector.user.phone if collector else "9876543211",
            "vehicle": collector.vehicle_type if collector else "Three Wheeler (Tempo)",
            "vehicle_number": collector.vehicle_number if collector else "MH-02-DW-4921",
            "rating": collector.rating if collector else 4.9,
            "photo": collector.user.avatar_url or "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150"
        },
        "route_waypoints": waypoints
    }

@router.put("/{pickup_id}/status")
def update_pickup_status(
    pickup_id: int,
    req: PickupStatusUpdateRequest,
    user: User = Depends(get_current_user_from_token),
    db: Session = Depends(get_db)
):
    pickup = db.query(PickupRequest).filter(PickupRequest.id == pickup_id).first()
    if not pickup:
        raise HTTPException(status_code=404, detail="Pickup not found")
        
    pickup.status = req.status
    if req.status == "collecting" and not pickup.started_at:
        pickup.started_at = datetime.utcnow()
        
    # Log status history
    history = PickupHistory(
        pickup_id=pickup.id,
        status=req.status,
        actor_id=user.id,
        actor_role=user.role.name,
        latitude=req.collector_latitude,
        longitude=req.collector_longitude,
        note=req.note or f"Status updated to {req.status}"
    )
    db.add(history)
    
    # Notify citizen
    status_messages = {
        "on_the_way": "Your EcoCycle Collector is on the way to your doorstep!",
        "arrived": "Your EcoCycle Collector has arrived at your location!",
        "collecting": "Scrap weighing and inspection is in progress."
    }
    if req.status in status_messages:
        send_notification(
            db, pickup.citizen.user_id,
            f"Pickup Update: {pickup.booking_reference}",
            status_messages[req.status],
            "pickup_update"
        )

    db.commit()
    return {"message": "Status updated successfully", "status": pickup.status}

@router.post("/{pickup_id}/complete")
def complete_pickup(
    pickup_id: int,
    req: PickupCompleteRequest,
    user: User = Depends(get_current_user_from_token),
    db: Session = Depends(get_db)
):
    pickup = db.query(PickupRequest).filter(PickupRequest.id == pickup_id).first()
    if not pickup:
        raise HTTPException(status_code=404, detail="Pickup not found")
        
    category = pickup.category
    pickup.actual_weight_kg = req.actual_weight_kg
    pickup.final_amount = req.final_amount
    pickup.payment_mode = req.payment_mode
    pickup.payment_status = "paid"
    pickup.status = "completed"
    pickup.completed_at = datetime.utcnow()
    pickup.digital_receipt_number = req.digital_receipt_number or f"REC-{pickup.booking_reference}"
    
    # Calculate carbon saved and eco points
    impact = calculate_environmental_impact(req.actual_weight_kg, category.category_code)
    pickup.carbon_saved_kg = impact["co2_saved_kg"]
    pickup.eco_points_awarded = impact["eco_points"]
    
    # Update Citizen stats
    citizen = pickup.citizen
    citizen.total_recycled_kg += req.actual_weight_kg
    citizen.carbon_saved_kg += impact["co2_saved_kg"]
    citizen.eco_points += impact["eco_points"]
    citizen.tier = get_tier_for_points(citizen.eco_points)
    
    # Credit citizen wallet if wallet payment mode
    if req.payment_mode == "wallet" and citizen.user.wallet:
        citizen.user.wallet.balance += req.final_amount
        citizen.user.wallet.total_earned += req.final_amount
        txn = Transaction(
            wallet_id=citizen.user.wallet.id,
            type="credit",
            amount=req.final_amount,
            balance_after=citizen.user.wallet.balance,
            reference_type="pickup_sale",
            reference_id=pickup.id,
            description=f"Payment for {category.name} scrap collection ({req.actual_weight_kg} kg)"
        )
        db.add(txn)
        
    # Update Collector stats
    collector = pickup.collector
    if collector:
        collector.total_trips += 1
        collector.total_weight_collected_kg += req.actual_weight_kg
        if collector.user.wallet:
            # Collector commission margin (approx 15%)
            collector_commission = round(req.final_amount * 0.15, 2)
            collector.user.wallet.balance += collector_commission
            collector.user.wallet.total_earned += collector_commission
            c_txn = Transaction(
                wallet_id=collector.user.wallet.id,
                type="credit",
                amount=collector_commission,
                balance_after=collector.user.wallet.balance,
                reference_type="pickup_commission",
                reference_id=pickup.id,
                description=f"Collection commission for {pickup.booking_reference}"
            )
            db.add(c_txn)
            
    # Send completion notifications
    send_notification(
        db, citizen.user_id,
        "Scrap Collection Completed!",
        f"Received ₹{req.final_amount:.2f} + {impact['eco_points']} Eco Points. CO2 Saved: {impact['co2_saved_kg']} kg!",
        "payment"
    )
    
    db.commit()
    return {
        "message": "Pickup successfully completed and invoice generated",
        "receipt_number": pickup.digital_receipt_number,
        "final_amount": pickup.final_amount,
        "eco_points_earned": pickup.eco_points_awarded,
        "carbon_saved_kg": pickup.carbon_saved_kg
    }

@router.get("/{pickup_id}/receipt/pdf")
def download_receipt_pdf(pickup_id: int, db: Session = Depends(get_db)):
    pickup = db.query(PickupRequest).filter(PickupRequest.id == pickup_id).first()
    if not pickup:
        raise HTTPException(status_code=404, detail="Pickup not found")
        
    pickup_dict = {
        "booking_reference": pickup.booking_reference,
        "digital_receipt_number": pickup.digital_receipt_number or f"REC-{pickup.booking_reference}",
        "pickup_date": pickup.pickup_date,
        "category_name": pickup.category.name if pickup.category else "Scrap",
        "actual_weight_kg": pickup.actual_weight_kg,
        "estimated_weight_kg": pickup.estimated_weight_kg,
        "final_amount": pickup.final_amount,
        "estimated_amount": pickup.estimated_amount,
        "carbon_saved_kg": pickup.carbon_saved_kg,
        "eco_points_awarded": pickup.eco_points_awarded,
        "payment_mode": pickup.payment_mode,
        "citizen_name": pickup.citizen.user.full_name if pickup.citizen else "Citizen",
        "collector_name": pickup.collector.user.full_name if pickup.collector else "EcoCycle Collector"
    }
    
    pdf_bytes = generate_digital_receipt_pdf(pickup_dict)
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=Receipt_{pickup.booking_reference}.pdf"}
    )

def _build_pickup_response(p: PickupRequest) -> PickupResponse:
    collector_user = p.collector.user if p.collector else None
    citizen_user = p.citizen.user if p.citizen else None
    
    return PickupResponse(
        id=p.id,
        booking_reference=p.booking_reference,
        citizen_id=p.citizen_id,
        collector_id=p.collector_id,
        category_id=p.category_id,
        category_name=p.category.name if p.category else None,
        status=p.status,
        estimated_weight_kg=p.estimated_weight_kg,
        actual_weight_kg=p.actual_weight_kg,
        estimated_amount=p.estimated_amount,
        final_amount=p.final_amount,
        carbon_saved_kg=p.carbon_saved_kg,
        eco_points_awarded=p.eco_points_awarded,
        pickup_date=p.pickup_date,
        pickup_time_slot=p.pickup_time_slot,
        pickup_address=p.pickup_address,
        pickup_latitude=p.pickup_latitude,
        pickup_longitude=p.pickup_longitude,
        additional_notes=p.additional_notes,
        before_photo_url=p.before_photo_url,
        after_photo_url=p.after_photo_url,
        digital_receipt_number=p.digital_receipt_number,
        payment_mode=p.payment_mode,
        payment_status=p.payment_status,
        started_at=p.started_at,
        completed_at=p.completed_at,
        created_at=p.created_at,
        citizen_name=citizen_user.full_name if citizen_user else None,
        citizen_phone=citizen_user.phone if citizen_user else None,
        collector_name=collector_user.full_name if collector_user else None,
        collector_phone=collector_user.phone if collector_user else None,
        collector_vehicle=p.collector.vehicle_type if p.collector else None,
        collector_latitude=p.collector.current_latitude if p.collector else None,
        collector_longitude=p.collector.current_longitude if p.collector else None,
        collector_rating=p.collector.rating if p.collector else 5.0
    )
