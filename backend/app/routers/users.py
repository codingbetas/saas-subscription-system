from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import select
from pydantic import BaseModel
from app.database import SessionLocal
from app import models, schemas
from app.auth import hash_password
from app.dependencies import get_current_user

router = APIRouter(prefix="/users", tags=["Users"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.post("/", response_model=schemas.UserResponse)
def create_user(user: schemas.UserCreate, db: Session = Depends(get_db)):
    existing_user = db.execute(select(models.User).filter(models.User.email == user.email)).scalar_one_or_none()
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    hashed_pw = hash_password(user.password)
    new_user = models.User(email=user.email, hashed_password=hashed_pw)
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user

@router.get("/me")
def get_me(current_user=Depends(get_current_user)):
    return {
        "id": current_user.id,
        "email": current_user.email,
        "role": current_user.role
    }

class ApiKeyUpdate(BaseModel):
    api_key: str
    provider: str # <--- ADD THIS
    custom_model: str | None = None

@router.post("/settings/api-key")
def update_api_key(
    data: ApiKeyUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    current_user.api_key = data.api_key
    current_user.provider = data.provider 
    current_user.custom_model = data.custom_model
    db.commit()
    return {"message": "API key updated successfully"}