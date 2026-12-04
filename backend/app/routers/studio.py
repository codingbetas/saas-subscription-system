from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import select
from pydantic import BaseModel
import os
from groq import Groq
from app.database import SessionLocal
from app.dependencies import get_current_user
from app import models

router = APIRouter(prefix="/studio", tags=["Studio"])
client = Groq(api_key=os.getenv("GROQ_API_KEY"))

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

class PromptRequest(BaseModel):
    prompt: str

@router.post("/generate")
def generate_ai(request: PromptRequest, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    # 1. The Paywall: Check if the user has an active subscription
    sub = db.execute(
        select(models.Subscription).filter(
            models.Subscription.user_id == current_user.id,
            models.Subscription.is_active == True
        ).order_by(models.Subscription.end_date.desc())
    ).scalars().first()

    if not sub:
        raise HTTPException(status_code=403, detail="Active subscription required to use the Studio.")

    # 2. Call the AI
    try:
        completion = client.chat.completions.create(
            model="qwen/qwen3.8-27b",
            messages=[{"role": "user", "content": request.prompt}],
            max_tokens=2048
        )
        return {"response": completion.choices[0].message.content}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))