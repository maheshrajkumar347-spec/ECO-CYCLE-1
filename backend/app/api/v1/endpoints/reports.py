import io
import csv
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.all_models import PickupRequest, Citizen, Collector, Recycler, WasteCategory
from app.api.v1.endpoints.auth import get_current_user_from_token

router = APIRouter()

@router.get("/export/carbon-summary.csv")
def export_carbon_summary_csv(db: Session = Depends(get_db)):
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["Booking Reference", "Date", "Citizen", "Category", "Actual Weight (kg)", "Carbon Saved (kg CO2e)", "Eco Points", "Status"])
    
    pickups = db.query(PickupRequest).all()
    for p in pickups:
        writer.writerow([
            p.booking_reference,
            p.pickup_date,
            p.citizen.user.full_name if p.citizen else "Citizen",
            p.category.name if p.category else "Scrap",
            p.actual_weight_kg or p.estimated_weight_kg,
            p.carbon_saved_kg,
            p.eco_points_awarded,
            p.status
        ])
        
    csv_bytes = output.getvalue().encode("utf-8")
    return Response(
        content=csv_bytes,
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=EcoCycle_Carbon_Report.csv"}
    )

@router.get("/export/ward-analytics.csv")
def export_ward_analytics_csv(db: Session = Depends(get_db)):
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["Ward Code", "Ward Name", "Active Households", "Active Collectors", "Total Scrap Diverted (kg)", "Landfill Avoidance %"])
    
    wards_data = [
        ["K-WEST", "Ward-K/West (Andheri)", 1240, 18, 14250.0, 94.2],
        ["H-WEST", "Ward-H/West (Bandra)", 980, 14, 11890.0, 96.0],
        ["G-NORTH", "Ward-G/North (Dharavi)", 2450, 32, 26420.0, 91.5],
        ["F-SOUTH", "Ward-F/South (Parel)", 820, 10, 8180.0, 89.0],
        ["A-SOUTH", "Ward-A (Colaba/Fort)", 650, 8, 6850.0, 93.0]
    ]
    for row in wards_data:
        writer.writerow(row)
        
    csv_bytes = output.getvalue().encode("utf-8")
    return Response(
        content=csv_bytes,
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=Municipal_Ward_Analytics.csv"}
    )
