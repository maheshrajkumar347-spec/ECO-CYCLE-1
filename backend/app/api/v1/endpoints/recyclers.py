import random
from datetime import datetime
from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.all_models import (
    User, Recycler, ScrapMarketplaceListing, RecyclerOrder, RecyclingBatch,
    WasteCategory, Wallet, Transaction
)
from app.api.v1.endpoints.auth import get_current_user_from_token
from app.schemas.schemas import (
    MarketplaceListingResponse, MarketplaceListingCreate, RecyclerOrderCreate,
    RecyclingBatchUpdate
)

router = APIRouter()

@router.get("/dashboard-stats")
def get_recycler_stats(
    user: User = Depends(get_current_user_from_token),
    db: Session = Depends(get_db)
):
    recycler = db.query(Recycler).filter(Recycler.user_id == user.id).first()
    if not recycler:
        raise HTTPException(status_code=404, detail="Recycler profile not found")
        
    orders_count = db.query(RecyclerOrder).filter(RecyclerOrder.recycler_id == recycler.id).count()
    active_batches = db.query(RecyclingBatch).filter(RecyclingBatch.recycler_id == recycler.id).all()
    
    total_carbon_credits = sum(b.carbon_credits_earned for b in active_batches)
    wallet_balance = user.wallet.balance if user.wallet else 0.0

    return {
        "company_name": recycler.company_name,
        "gstin": recycler.gstin,
        "factory_address": recycler.factory_address,
        "is_authorized": recycler.is_authorized,
        "total_processed_tonnes": recycler.total_processed_tonnes,
        "total_orders": orders_count,
        "active_batches_count": len(active_batches),
        "carbon_credits_earned": round(total_carbon_credits, 2),
        "wallet_balance": wallet_balance
    }

@router.get("/marketplace", response_model=List[MarketplaceListingResponse])
def get_marketplace_listings(db: Session = Depends(get_db)):
    listings = db.query(ScrapMarketplaceListing).filter(
        ScrapMarketplaceListing.status == "available"
    ).order_by(ScrapMarketplaceListing.created_at.desc()).all()
    
    result = []
    for item in listings:
        seller_user = item.seller_collector.user if item.seller_collector else None
        result.append(MarketplaceListingResponse(
            id=item.id,
            seller_collector_id=item.seller_collector_id,
            seller_name=seller_user.full_name if seller_user else "Verified Aggregator",
            seller_phone=seller_user.phone if seller_user else "9876543210",
            category_id=item.category_id,
            category_name=item.category.name if item.category else "Scrap",
            available_weight_kg=item.available_weight_kg,
            asking_price_per_kg=item.asking_price_per_kg,
            total_batch_value=round(item.available_weight_kg * item.asking_price_per_kg, 2),
            location_hub=item.location_hub,
            quality_grade=item.quality_grade,
            status=item.status,
            created_at=item.created_at
        ))
    return result

@router.post("/orders/buy")
def buy_scrap_batch(
    req: RecyclerOrderCreate,
    user: User = Depends(get_current_user_from_token),
    db: Session = Depends(get_db)
):
    recycler = db.query(Recycler).filter(Recycler.user_id == user.id).first()
    if not recycler:
        raise HTTPException(status_code=400, detail="Only authorized recyclers can place bulk orders")
        
    listing = db.query(ScrapMarketplaceListing).filter(
        ScrapMarketplaceListing.id == req.listing_id,
        ScrapMarketplaceListing.status == "available"
    ).first()
    if not listing:
        raise HTTPException(status_code=404, detail="Scrap batch listing no longer available")
        
    total_amount = round(req.quantity_kg * listing.asking_price_per_kg, 2)
    order_ref = f"ORD-REC-2026-{random.randint(1000, 9999)}"
    
    # Create Recycler Order
    order = RecyclerOrder(
        order_reference=order_ref,
        recycler_id=recycler.id,
        listing_id=listing.id,
        quantity_kg=req.quantity_kg,
        total_amount=total_amount,
        status="confirmed",
        transport_tracking_id=f"TRK-MH-{random.randint(5000, 9999)}"
    )
    db.add(order)
    
    # Update listing status if fully procured
    if req.quantity_kg >= listing.available_weight_kg:
        listing.status = "sold"
    else:
        listing.available_weight_kg -= req.quantity_kg
        
    # Auto initialize a recycling processing batch
    batch = RecyclingBatch(
        batch_number=f"BATCH-2026-{random.randint(100, 999)}",
        recycler_id=recycler.id,
        order_id=order.id,
        material_type=listing.category.name if listing.category else "Polymer Scrap",
        input_weight_tonnes=round(req.quantity_kg / 1000.0, 2),
        output_weight_tonnes=round((req.quantity_kg * 0.92) / 1000.0, 2),
        processing_stage="Sorted",
        carbon_credits_earned=round((req.quantity_kg / 1000.0) * 1.8, 2)
    )
    db.add(batch)
    
    # Update recycler throughput
    recycler.total_processed_tonnes += round(req.quantity_kg / 1000.0, 2)
    
    db.commit()
    return {
        "message": "Bulk scrap procurement order placed successfully",
        "order_reference": order_ref,
        "total_amount": total_amount,
        "transport_tracking_id": order.transport_tracking_id
    }

@router.get("/batches")
def get_recycling_batches(
    user: User = Depends(get_current_user_from_token),
    db: Session = Depends(get_db)
):
    recycler = db.query(Recycler).filter(Recycler.user_id == user.id).first()
    if not recycler:
        return []
    batches = db.query(RecyclingBatch).filter(
        RecyclingBatch.recycler_id == recycler.id
    ).order_by(RecyclingBatch.started_at.desc()).all()
    
    return [{
        "id": b.id,
        "batch_number": b.batch_number,
        "material_type": b.material_type,
        "input_weight_tonnes": b.input_weight_tonnes,
        "output_weight_tonnes": b.output_weight_tonnes,
        "processing_stage": b.processing_stage,
        "carbon_credits_earned": b.carbon_credits_earned,
        "started_at": b.started_at.strftime("%Y-%m-%d %H:%M")
    } for b in batches]

@router.put("/batches/{batch_id}/stage")
def update_batch_stage(
    batch_id: int,
    req: RecyclingBatchUpdate,
    user: User = Depends(get_current_user_from_token),
    db: Session = Depends(get_db)
):
    batch = db.query(RecyclingBatch).filter(RecyclingBatch.id == batch_id).first()
    if not batch:
        raise HTTPException(status_code=404, detail="Recycling batch not found")
        
    batch.processing_stage = req.processing_stage
    if req.output_weight_tonnes is not None:
        batch.output_weight_tonnes = req.output_weight_tonnes
    if req.processing_stage in ["Granulated", "Recycled Flakes"]:
        batch.completed_at = datetime.utcnow()
        
    db.commit()
    return {"message": "Batch processing stage updated", "stage": batch.processing_stage}
