import os
import razorpay
import hmac
import hashlib
import json
from fastapi import APIRouter, Depends, HTTPException, Header, Request
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from sqlalchemy import select
from datetime import datetime, timedelta
from app.database import SessionLocal
from app.dependencies import get_current_user
from app import models
from app.schemas import SubscriptionResponse

router = APIRouter(prefix="/subscription", tags=["Subscription"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

razorpay_client = razorpay.Client(auth=(os.getenv("RAZORPAY_KEY_ID"), os.getenv("RAZORPAY_KEY_SECRET")))

# ==========================================
# 1. CHECKOUT ENDPOINT (Fixes Idempotency)
# ==========================================
@router.post("/checkout/{plan_id}")
def create_checkout_session(
    plan_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
    idempotency_key: str = Header(None, alias="X-Idempotency-Key")
):
    # Check if we already created an order for this exact click
    if idempotency_key:
        existing = db.execute(select(models.IdempotencyKey).filter(
            models.IdempotencyKey.key == idempotency_key,
            models.IdempotencyKey.user_id == current_user.id
        )).scalar_one_or_none()
        
        if existing:
            return json.loads(existing.response_data)

    plan = db.execute(select(models.Plan).filter(models.Plan.id == plan_id)).scalar_one_or_none()
    if not plan:
        raise HTTPException(status_code=404, detail="Plan not found")

    # Create the Razorpay Order
    try:
        # Amount in paise (INR * 100)
        amount_in_paise = int(plan.price * 100) 
        order = razorpay_client.order.create({
            "amount": amount_in_paise,
            "currency": "INR",
            "receipt": f"receipt_{current_user.id}_{plan_id}_{int(datetime.utcnow().timestamp())}",
            "notes": {
                "user_id": str(current_user.id),
                "plan_id": str(plan.id)
            }
        })
        
        response_data = {
            "order_id": order["id"], 
            "amount": order["amount"],
            "currency": order["currency"],
            "key_id": os.getenv("RAZORPAY_KEY_ID")
        }

        # Save Idempotency Key atomically
        if idempotency_key:
            new_key = models.IdempotencyKey(
                key=idempotency_key, user_id=current_user.id,
                response_data=json.dumps(response_data)
            )
            db.add(new_key)
            try:
                db.commit()
            except IntegrityError:
                db.rollback() # Another request beat us to it, safe to ignore

        return response_data
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


# ==========================================
# 2. WEBHOOK ENDPOINT (Fixes Deduplication & Signature)
# ==========================================
@router.post("/webhook")
async def razorpay_webhook(request: Request, db: Session = Depends(get_db)):
    payload = await request.body()
    signature = request.headers.get("x-razorpay-signature")
    
    if not signature:
        raise HTTPException(status_code=400, detail="Missing signature")

    webhook_secret = os.getenv("RAZORPAY_WEBHOOK_SECRET")
    
    # Verify Signature
    expected_signature = hmac.new(
        webhook_secret.encode(), payload, hashlib.sha256
    ).hexdigest()

    if not hmac.compare_digest(expected_signature, signature):
        raise HTTPException(status_code=400, detail="Invalid signature")

    event = json.loads(payload)
    
    if event['event'] == 'payment.captured':
        payment_entity = event['payload']['payment']['entity']
        payment_id = payment_entity['id']
        notes = payment_entity['notes']
        
        user_id = int(notes['user_id'])
        plan_id = int(notes['plan_id'])

        # Deduplication Check
        existing = db.execute(select(models.ProcessedWebhook).filter(
            models.ProcessedWebhook.event_id == payment_id
        )).scalar_one_or_none()

        if existing:
            print(f"⚠️ Webhook {payment_id} already processed. Skipping.")
            return {"status": "success"}

        # Fetch Plan
        plan = db.execute(select(models.Plan).filter(models.Plan.id == plan_id)).scalar_one_or_none()
        if plan:
            start_date = datetime.utcnow()
            end_date = start_date + timedelta(days=plan.duration_days)

            # Create Subscription
            subscription = models.Subscription(
                user_id=user_id, plan_id=plan_id,
                start_date=start_date, end_date=end_date, is_active=True
            )
            db.add(subscription)
            
            # Create Outbox Event
            outbox_event = models.OutboxEvent(
                event_type="subscription.created",
                payload=json.dumps({"user_id": user_id, "plan_name": plan.name})
            )
            db.add(outbox_event)

            # Mark Webhook as Processed
            db.add(models.ProcessedWebhook(event_id=payment_id))
            
            # Commit all changes atomically
            db.commit()
            print(f"✅ Successfully created subscription for User {user_id} on Plan {plan_id}")

    return {"status": "success"}


# ==========================================
# 3. GET SUBSCRIPTION & CANCEL (Kept for compatibility)
# ==========================================
@router.get("/my-subscription", response_model=SubscriptionResponse)
def get_my_subscription(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    subscription = db.execute(
        select(models.Subscription)
        .filter(
            models.Subscription.user_id == current_user.id,
            models.Subscription.is_active == True
        )
        .order_by(models.Subscription.end_date.desc())
    ).scalars().first()

    if not subscription:
        raise HTTPException(status_code=404, detail="No active subscription")

    # Check if it expired
    if subscription.end_date < datetime.utcnow():
        subscription.is_active = False
        db.commit()
        raise HTTPException(status_code=400, detail="Subscription expired")

    return subscription

@router.post("/cancel")
def cancel_subscription(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    subscription = db.execute(
        select(models.Subscription).filter(
            models.Subscription.user_id == current_user.id,
            models.Subscription.is_active == True
        )
    ).scalars().first()

    if not subscription:
        raise HTTPException(status_code=404, detail="No active subscription")

    subscription.is_active = False
    db.commit()
    return {"message": "Subscription cancelled"}