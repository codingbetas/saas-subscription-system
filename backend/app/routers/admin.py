from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import select, func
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
def get_stats(db: Session = Depends(get_db), current_user=Depends(get_current_admin)):
    subs_count = db.execute(select(func.count()).select_from(models.Subscription).filter(models.Subscription.is_active == True)).scalar()
    plans_count = db.execute(select(func.count()).select_from(models.Plan).filter(models.Plan.is_active == True)).scalar()
    return {"totalSubscribers": subs_count, "activePlans": plans_count}