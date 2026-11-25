from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import SessionLocal
from app.dependencies import get_current_admin
from app import models

router = APIRouter(prefix="/admin", tags=["Admin"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.get("/dashboard")
def admin_dashboard(current_user=Depends(get_current_admin)):
    return {"message": "Admin dashboard coming soon"}

@router.get("/stats")
def get_stats(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_admin),
):
    return {
        "totalSubscribers": db.query(models.Subscription)
            .filter(models.Subscription.is_active == True).count(),
        "activePlans": db.query(models.Plan)
            .filter(models.Plan.is_active == True).count(),
    }