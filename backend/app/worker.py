import time
from datetime import datetime, timedelta
from sqlalchemy import select, update
from sqlalchemy.exc import SQLAlchemyError
from app.database import SessionLocal
from app import models

def process_outbox():
    print("Worker started. Listening for events...")
    last_expiry_check = datetime.utcnow()

    while True:
        db = SessionLocal()
        try:
            # 1. Process Outbox Events (Skip Locked for multiple workers)
            events = db.execute(
                select(models.OutboxEvent)
                .filter(models.OutboxEvent.processed == False)
                .with_for_update(skip_locked=True)
                .limit(10)
            ).scalars().all()

            for event in events:
                print(f"[WORKER] Processing: {event.event_type} -> {event.payload}")
                time.sleep(1) # Simulate sending email
                print(f"[WORKER] Sent email for user data: {event.payload}")
                event.processed = True
                db.commit()
                
        except SQLAlchemyError as e:
            print(f"Worker DB error: {e}")
            db.rollback()
        except Exception as e:
            print(f"Worker unexpected error: {e}")
            db.rollback()
        finally:
            db.close()

        # 2. Check for Expired Subscriptions (Run once every hour)
        if datetime.utcnow() - last_expiry_check > timedelta(hours=1):
            print("[WORKER] Checking for expired subscriptions...")
            db_expire = SessionLocal()
            try:
                result = db_expire.execute(
                    update(models.Subscription)
                    .where(
                        models.Subscription.end_date < datetime.utcnow(),
                        models.Subscription.is_active == True
                    )
                    .values(is_active=False)
                )
                db_expire.commit()
                print(f"[WORKER] Expired {result.rowcount} subscriptions.")
            except Exception as e:
                print(f"Expiry check error: {e}")
                db_expire.rollback()
            finally:
                db_expire.close()
            last_expiry_check = datetime.utcnow()

        time.sleep(5) # Poll every 5 seconds

if __name__ == "__main__":
    process_outbox()