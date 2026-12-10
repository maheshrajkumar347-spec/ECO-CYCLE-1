import random
from datetime import datetime
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.all_models import User, Citizen, Complaint, ComplaintReply
from app.api.v1.endpoints.auth import get_current_user_from_token
from app.schemas.schemas import ComplaintCreate, ComplaintReplyCreate, ComplaintResponse

router = APIRouter()

@router.get("/", response_model=List[ComplaintResponse])
def get_complaints(
    user: User = Depends(get_current_user_from_token),
    db: Session = Depends(get_db)
):
    role = user.role.name
    if role == "citizen" and user.citizen_profile:
        complaints = db.query(Complaint).filter(Complaint.citizen_id == user.citizen_profile.id).all()
    elif role == "collector" and user.collector_profile:
        complaints = db.query(Complaint).filter(Complaint.collector_id == user.collector_profile.id).all()
    else:
        complaints = db.query(Complaint).order_by(Complaint.created_at.desc()).all()
        
    result = []
    for c in complaints:
        replies = []
        for r in c.replies:
            replies.append({
                "id": r.id,
                "author_name": r.author.full_name if r.author else "Officer",
                "message": r.message,
                "created_at": r.created_at.strftime("%Y-%m-%d %H:%M")
            })
        result.append(ComplaintResponse(
            id=c.id,
            complaint_ticket=c.complaint_ticket,
            citizen_id=c.citizen_id,
            citizen_name=c.citizen.user.full_name if c.citizen else "Citizen",
            collector_id=c.collector_id,
            collector_name=c.collector_id and "Ramesh Kumar" or None,
            pickup_id=c.pickup_id,
            title=c.title,
            description=c.description,
            category=c.category,
            status=c.status,
            priority=c.priority,
            resolution_notes=c.resolution_notes,
            created_at=c.created_at,
            replies=replies
        ))
    return result

@router.post("/", response_model=ComplaintResponse)
def create_complaint(
    req: ComplaintCreate,
    user: User = Depends(get_current_user_from_token),
    db: Session = Depends(get_db)
):
    citizen = db.query(Citizen).filter(Citizen.user_id == user.id).first()
    if not citizen:
        raise HTTPException(status_code=400, detail="Only citizens can lodge complaints")
        
    ticket = f"TKT-2026-{random.randint(100, 999)}"
    complaint = Complaint(
        complaint_ticket=ticket,
        citizen_id=citizen.id,
        collector_id=req.collector_id,
        pickup_id=req.pickup_id,
        title=req.title,
        description=req.description,
        category=req.category,
        status="pending",
        priority=req.priority
    )
    db.add(complaint)
    db.commit()
    db.refresh(complaint)
    
    return ComplaintResponse(
        id=complaint.id,
        complaint_ticket=complaint.complaint_ticket,
        citizen_id=complaint.citizen_id,
        citizen_name=user.full_name,
        collector_id=complaint.collector_id,
        pickup_id=complaint.pickup_id,
        title=complaint.title,
        description=complaint.description,
        category=complaint.category,
        status=complaint.status,
        priority=complaint.priority,
        resolution_notes=None,
        created_at=complaint.created_at,
        replies=[]
    )

@router.post("/{complaint_id}/reply")
def reply_to_complaint(
    complaint_id: int,
    req: ComplaintReplyCreate,
    user: User = Depends(get_current_user_from_token),
    db: Session = Depends(get_db)
):
    complaint = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")
        
    reply = ComplaintReply(
        complaint_id=complaint.id,
        author_user_id=user.id,
        message=req.message
    )
    db.add(reply)
    if user.role.name in ["government", "super_admin"]:
        complaint.status = "in_progress"
        
    db.commit()
    return {"message": "Reply added successfully"}

@router.put("/{complaint_id}/resolve")
def resolve_complaint(
    complaint_id: int,
    resolution_notes: str,
    user: User = Depends(get_current_user_from_token),
    db: Session = Depends(get_db)
):
    complaint = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")
        
    complaint.status = "resolved"
    complaint.resolution_notes = resolution_notes
    db.commit()
    return {"message": "Complaint marked as resolved"}
