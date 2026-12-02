import os
import razorpay
import hmac
import hashlib
import json
from fastapi import APIRouter, Depends, HTTPException, Header, Request
from sqlalchemy.orm import Session, joinedload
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

def check_and_update_subscription(db: Session, subscription: models.Subscription):
    if subscription.end_date and subscription.end_date < datetime.utcnow():
        subscription.is_active = False
        db.commit()

@router.post("/subscribe/{plan_id}", response_model=SubscriptionResponse)
def subscribe(
    plan_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
    idempotency_key: str = Header(None, alias="X-Idempotency-Key")
):
    if idempotency_key:
        existing_key = db.execute(
            select(models.IdempotencyKey).filter(
                models.IdempotencyKey.key == idempotency_key,
                models.IdempotencyKey.user_id == current_user.id
            ).with_for_update()
        ).scalar_one_or_none()
        
        if existing_key:
            return SubscriptionResponse.model_validate_json(existing_key.response_data)

    existing_sub = db.execute(
        select(models.Subscription).filter(
            models.Subscription.user_id == current_user.id,
            models.Subscription.is_active == True
        )
    ).scalar_one_or_none()

    if existing_sub:
        raise HTTPException(status_code=400, detail="User already has active subscription")

    plan = db.execute(select(models.Plan).filter(models.Plan.id == plan_id)).scalar_one_or_none()
    if not plan:
        raise HTTPException(status_code=404, detail="Plan not found")

    start_date = datetime.utcnow()
    end_date = start_date + timedelta(days=plan.duration_days)
    subscription = models.Subscription(
        user_id=current_user.id, plan_id=plan_id,
        start_date=start_date, end_date=end_date, is_active=True
    )
    db.add(subscription)
    
    outbox_event = models.OutboxEvent(
        event_type="subscription.created",
        payload=json.dumps({"user_id": current_user.id, "plan_name": plan.name})
    )
    db.add(outbox_event)
    db.flush()

    response_obj = SubscriptionResponse(
        id=subscription.id,
        user_id=current_user.id,
        plan_id=plan.id,
        is_active=True,
        start_date=start_date,
        end_date=end_date,
        plan={"id": plan.id, "name": plan.name, "price": plan.price, "duration_days": plan.duration_days}
    )

    if idempotency_key:
        new_key = models.IdempotencyKey(
            key=idempotency_key, user_id=current_user.id,
            response_data=response_obj.model_dump_json() 
        )
        db.add(new_key)

    db.commit()
    db.refresh(subscription)
    return SubscriptionResponse.model_validate(subscription)

razorpay_client = razorpay.Client(auth=(os.getenv("RAZORPAY_KEY_ID"), os.getenv("RAZORPAY_KEY_SECRET")))

@router.post("/checkout/{plan_id}")
def create_checkout_session(
    plan_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    plan = db.execute(select(models.Plan).filter(models.Plan.id == plan_id)).scalar_one_or_none()
    if not plan:
        raise HTTPException(status_code=404, detail="Plan not found")

    # Razorpay expects the amount in paise (INR * 100)
    # Assuming your plan.price is in USD, let's convert to INR for testing (1 USD = 83 INR)
    amount_in_inr = plan.price * 83 
    amount_in_paise = int(amount_in_inr * 100) 

    try:
        order = razorpay_client.order.create({
            "amount": amount_in_paise,
            "currency": "INR",
            "receipt": f"receipt_{current_user.id}_{plan_id}",
            "notes": {
                "user_id": str(current_user.id),
                "plan_id": str(plan.id)
            }
        })
        return {
            "order_id": order["id"], 
            "amount": order["amount"],
            "currency": order["currency"],
            "key_id": os.getenv("RAZORPAY_KEY_ID")
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/webhook")
async def razorpay_webhook(request: Request, db: Session = Depends(get_db)):
    payload = await request.body()
    signature = request.headers.get("x-razorpay-signature")
    webhook_secret = os.getenv("RAZORPAY_WEBHOOK_SECRET")

    # Verify the webhook signature
    expected_signature = hmac.new(
        webhook_secret.encode(), payload, hashlib.sha256
    ).hexdigest()

    if not hmac.compare_digest(expected_signature, signature):
        raise HTTPException(status_code=400, detail="Invalid signature")

    event = json.loads(payload)
    
    if event['event'] == 'payment.captured':
        payment_entity = event['payload']['payment']['entity']
        notes = payment_entity['notes']
        
        user_id = int(notes['user_id'])
        plan_id = int(notes['plan_id'])

        plan = db.execute(select(models.Plan).filter(models.Plan.id == plan_id)).scalar_one_or_none()
        if plan:
            start_date = datetime.utcnow()
            end_date = start_date + timedelta(days=plan.duration_days)

            subscription = models.Subscription(
                user_id=user_id, plan_id=plan_id,
                start_date=start_date, end_date=end_date, is_active=True
            )
            db.add(subscription)
            
            outbox_event = models.OutboxEvent(
                event_type="subscription.created",
                payload=json.dumps({"user_id": user_id, "plan_name": plan.name})
            )
            db.add(outbox_event)
            db.commit()
            print(f"✅ Successfully created subscription for User {user_id} on Plan {plan_id}")

    return {"status": "success"}