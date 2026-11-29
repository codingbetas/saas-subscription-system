import time
from sqlalchemy import select
from app.database import SessionLocal
from app import models

def process_outbox():
    print("Worker started. Listening for events...")
    while True:
        db = SessionLocal()
        try:
            events = db.execute(select(models.OutboxEvent).filter(models.OutboxEvent.processed == False)).scalars().all()
            for event in events:
                print(f"[WORKER] Processing: {event.event_type} -> {event.payload}")
                time.sleep(1) 
                print(f"[WORKER] Sent email for user data: {event.payload}")
                event.processed = True
                db.commit()
        except Exception as e:
            print("Worker error:", e)
        finally:
            db.close()
        time.sleep(2)

if __name__ == "__main__":
    process_outbox()