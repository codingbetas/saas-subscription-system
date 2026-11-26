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
    # 1. Check for existing key (with Row Lock and User Scoping)
    if idempotency_key:
        existing_key = db.query(models.IdempotencyKey).filter(
            models.IdempotencyKey.key == idempotency_key,
            models.IdempotencyKey.user_id == current_user.id
        ).with_for_update().first()
        
        if existing_key:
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

    # 4. Prepare Subscription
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
    
    # 5. Prepare Outbox Event
    event_payload = json.dumps({"user_id": current_user.id, "plan_name": plan.name})
    outbox_event = models.OutboxEvent(
        event_type="subscription.created",
        payload=event_payload
    )
    db.add(outbox_event)

    db.flush()

    # 6. Prepare the response object (so we can save it to the idempotency table)
    # Note: We don't need db.refresh() because we know the exact data we are saving!
    response_obj = SubscriptionResponse(
        id=subscription.id or 0, # Will be populated upon commit
        user_id=current_user.id,
        plan_id=plan.id,
        is_active=True,
        start_date=start_date,
        end_date=end_date,
        plan={
            "id": plan.id, "name": plan.name, "price": plan.price, "duration_days": plan.duration_days
        }
    )

    # 7. Prepare the Idempotency Key
    if idempotency_key:
        new_key = models.IdempotencyKey(
            key=idempotency_key,
            user_id=current_user.id,
            response_data=response_obj.model_dump_json() 
        )
        db.add(new_key)

    # 8. ATOMIC COMMIT: Save Subscription, Outbox Event, AND Idempotency Key all at once!
    db.commit()
    
    # 9. Refresh to get the final DB-assigned ID (if you need to return it)
    db.refresh(subscription)
    
    # Update the response with the real ID before returning
    final_response = SubscriptionResponse.model_validate(subscription)
    return final_response