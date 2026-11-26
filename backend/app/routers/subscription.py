from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload
from datetime import datetime, timedelta

from app.database import SessionLocal
from app.dependencies import get_current_user
from app import models
from app.schemas import SubscriptionResponse
import json
from fastapi import Header
from app.schemas import SubscriptionResponse

router = APIRouter(prefix="/subscription", tags=["Subscription"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# Check if subscription expired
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
    # 1. Check if we already processed this exact request
    if idempotency_key:
        existing_key = db.query(models.IdempotencyKey).filter(
            models.IdempotencyKey.key == idempotency_key
        ).first()
        
        if existing_key:
            # Return the exact same response as before, parsed back into Pydantic
            return SubscriptionResponse.model_validate_json(existing_key.response_data)

    # 2. Check for existing active subscription
    existing_subscription = db.query(models.Subscription).filter(
        models.Subscription.user_id == current_user.id,
        models.Subscription.is_active == True
    ).first()

    if existing_subscription:
        raise HTTPException(status_code=400, detail="User already has active subscription")

    # 3. Validate Plan
    plan = db.query(models.Plan).filter(models.Plan.id == plan_id).first()
    if not plan:
        raise HTTPException(status_code=404, detail="Plan not found")

    # 4. Create Subscription
    start_date = datetime.utcnow()
    end_date = start_date + timedelta(days=plan.duration_days)

    subscription = models.Subscription(
        user_id=current_user.id,
        plan_id=plan_id,
        start_date=start_date,
        end_date=end_date,
        is_active=True
    )

    db.add(subscription)

    # 👇 ADD THIS: Write an event to the outbox in the SAME transaction
    event_payload = json.dumps({"user_id": current_user.id, "plan_name": plan.name})
    outbox_event = models.OutboxEvent(
        event_type="subscription.created",
        payload=event_payload
    )
    db.add(outbox_event)

    db.commit()
    db.refresh(subscription)

    # 5. Format the response exactly like the schema
    response_obj = SubscriptionResponse.model_validate(subscription)

    # 6. Save the Idempotency Key and the response JSON
    if idempotency_key:
        new_key = models.IdempotencyKey(
            key=idempotency_key,
            user_id=current_user.id,
            response_data=response_obj.model_dump_json() # Saves as JSON string
        )
        db.add(new_key)
        db.commit()

    return response_obj