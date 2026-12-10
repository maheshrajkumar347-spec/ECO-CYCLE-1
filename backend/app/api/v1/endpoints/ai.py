import os
from typing import Optional, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.config import settings
from app.models.all_models import User, AIPrediction
from app.schemas.schemas import AIAnalysisResponse
from app.services.ai_service import AIWasteDetector
from app.api.v1.endpoints.auth import get_current_user_from_token

router = APIRouter()

@router.post("/classify-waste", response_model=AIAnalysisResponse)
async def classify_waste_image(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    """
    Intelligent Computer Vision inference endpoint.
    Processes raw scrap image to identify material type, estimated weight, market value,
    recyclability percentage, and hazardous flags.
    """
    contents = await file.read()
    if not contents:
        raise HTTPException(status_code=400, detail="Empty image file uploaded")
        
    analysis = AIWasteDetector.analyze_image_bytes(contents, filename=file.filename)
    
    # Save uploaded image locally for reference
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    file_path = os.path.join(settings.UPLOAD_DIR, f"scan_{file.filename}")
    try:
        with open(file_path, "wb") as f:
            f.write(contents)
    except Exception:
        pass

    return AIAnalysisResponse(**analysis)

@router.post("/chat-assistant")
def ai_chat_assistant(query: Dict[str, str]):
    user_msg = query.get("message", "").lower()
    
    if "price" in user_msg or "rate" in user_msg:
        reply = "Current official scrap benchmark prices: Paper (₹14/kg), Plastic PET (₹18/kg), Metals (₹32/kg for iron, ₹450/kg for copper), Glass (₹6/kg), and E-Waste (₹45-₹150/kg)."
    elif "e-waste" in user_msg or "electronic" in user_msg or "laptop" in user_msg or "battery" in user_msg:
        reply = "E-Waste contains hazardous heavy metals like lead and cadmium. Please do not dismantle batteries or circuit boards. Schedule a doorstep pickup on EcoCycle for safe formal processing."
    elif "point" in user_msg or "reward" in user_msg or "coupon" in user_msg:
        reply = "You earn 10 Eco Points for every 1 kg of waste recycled! You can redeem points in the Rewards tab for grocery discount vouchers and unlock Bronze/Silver/Gold/Diamond tiers."
    elif "pickup" in user_msg or "book" in user_msg or "schedule" in user_msg:
        reply = "To schedule a pickup, simply click 'Book Pickup' on your citizen dashboard, upload a photo for AI material detection, select your time slot, and our nearest EcoCycle Collector will arrive at your doorstep!"
    elif "carbon" in user_msg or "co2" in user_msg or "environment" in user_msg:
        reply = "Recycling 1 kg of plastic avoids 1.8 kg of CO2e emissions, and 1 kg of paper avoids 1.3 kg of CO2e. For every 20 kg of CO2 prevented, you offset the carbon equivalent of 1 fully grown tree!"
    else:
        reply = "I am your EcoCycle AI Circular Economy Assistant! I can help you identify scrap materials, calculate scrap prices, guide you on e-waste safety, and track your carbon savings. How can I assist you today?"
        
    return {"reply": reply}
