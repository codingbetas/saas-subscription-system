from pydantic import BaseModel, EmailStr
from datetime import datetime


class UserCreate(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: int
    email: EmailStr
    role: str
    created_at: datetime

    
    class Config:
        from_attributes = True

class PlanCreate(BaseModel):
    name: str
    price: float
    duration_days: int


class PlanResponse(BaseModel):
    id: int
    name: str
    price: float
    duration_days: int
    is_active: bool

    
    class Config:
        from_attributes = True

class PlanNested(BaseModel):
    id: int
    name: str
    price: float
    duration_days: int
    class Config:
        from_attributes = True

class SubscriptionCreate(BaseModel):
    plan_id: int


# Update your existing SubscriptionResponse
class SubscriptionResponse(BaseModel):
    id: int
    user_id: int
    is_active: bool
    start_date: datetime
    end_date: datetime
    plan: PlanNested          # <--- ADD THIS LINE
    class Config:
        from_attributes = True