from fastapi import APIRouter
from app.api.v1.endpoints import (
    auth, citizens, collectors, recyclers, government,
    pickups, ai, complaints, rewards, reports, admin
)

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(citizens.router, prefix="/citizens", tags=["Citizens"])
api_router.include_router(collectors.router, prefix="/collectors", tags=["Collectors"])
api_router.include_router(recyclers.router, prefix="/recyclers", tags=["Recyclers"])
api_router.include_router(government.router, prefix="/government", tags=["Government & Municipal"])
api_router.include_router(pickups.router, prefix="/pickups", tags=["Pickups & Doorstep Collection"])
api_router.include_router(ai.router, prefix="/ai", tags=["AI & Computer Vision Waste Engine"])
api_router.include_router(complaints.router, prefix="/complaints", tags=["Complaints & Grievances"])
api_router.include_router(rewards.router, prefix="/rewards", tags=["Eco Points & Badges"])
api_router.include_router(reports.router, prefix="/reports", tags=["Reports & Analytics Export"])
api_router.include_router(admin.router, prefix="/admin", tags=["Super Admin"])
