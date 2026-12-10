from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.all_models import User, WasteCategory, SystemSetting, AuditLog
from app.api.v1.endpoints.auth import get_current_user_from_token

router = APIRouter()

@router.get("/users")
def get_all_users(db: Session = Depends(get_db)):
    users = db.query(User).all()
    return [{
        "id": u.id,
        "full_name": u.full_name,
        "email": u.email,
        "phone": u.phone,
        "role": u.role.name if u.role else "citizen",
        "is_active": u.is_active,
        "is_verified": u.is_verified,
        "created_at": u.created_at.strftime("%Y-%m-%d")
    } for u in users]

@router.put("/waste-prices/{category_id}")
def update_waste_price(
    category_id: int,
    new_price: float,
    db: Session = Depends(get_db)
):
    cat = db.query(WasteCategory).filter(WasteCategory.id == category_id).first()
    if not cat:
        raise HTTPException(status_code=404, detail="Category not found")
        
    old_price = cat.base_price_per_kg
    cat.base_price_per_kg = new_price
    
    # Audit log
    log = AuditLog(
        action="UPDATE_WASTE_PRICE",
        entity_name="waste_categories",
        entity_id=category_id,
        details={"old_price": old_price, "new_price": new_price, "category": cat.name}
    )
    db.add(log)
    db.commit()
    
    return {"message": f"Price for {cat.name} updated to ₹{new_price:.2f}/kg", "new_price": new_price}

@router.get("/system-settings")
def get_system_settings(db: Session = Depends(get_db)):
    settings = db.query(SystemSetting).all()
    return [{
        "id": s.id,
        "key": s.setting_key,
        "value": s.setting_value,
        "description": s.description
    } for s in settings]

@router.put("/system-settings/{setting_key}")
def update_system_setting(
    setting_key: str,
    setting_value: str,
    db: Session = Depends(get_db)
):
    s = db.query(SystemSetting).filter(SystemSetting.setting_key == setting_key).first()
    if not s:
        s = SystemSetting(setting_key=setting_key, setting_value=setting_value)
        db.add(s)
    else:
        s.setting_value = setting_value
    db.commit()
    return {"message": f"Setting '{setting_key}' updated", "value": setting_value}
