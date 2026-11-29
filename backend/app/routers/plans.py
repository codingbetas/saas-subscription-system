from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import select
from app.database import SessionLocal
from app import models, schemas
from app.dependencies import get_current_admin

router = APIRouter(prefix="/plans", tags=["Plans"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.post("/", response_model=schemas.PlanResponse)
def create_plan(plan: schemas.PlanCreate, db: Session = Depends(get_db), current_user=Depends(get_current_admin)):
    existing_plan = db.execute(select(models.Plan).filter(models.Plan.name == plan.name)).scalar_one_or_none()
    if existing_plan:
        raise HTTPException(status_code=400, detail="Plan already exists")

    new_plan = models.Plan(name=plan.name, price=plan.price, duration_days=plan.duration_days)
    db.add(new_plan)
    db.commit()
    db.refresh(new_plan)
    return new_plan

@router.get("/", response_model=list[schemas.PlanResponse])
def get_plans(db: Session = Depends(get_db)):
    plans = db.execute(select(models.Plan).filter(models.Plan.is_active == True)).scalars().all()
    return plans