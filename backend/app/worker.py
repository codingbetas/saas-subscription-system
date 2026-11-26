import time
from app.database import SessionLocal
from app import models

def process_outbox():
    print("Worker started. Listening for events...")
    while True:
        db = SessionLocal()
        try:
            # Find unprocessed events
            events = db.query(models.OutboxEvent).filter(
                models.OutboxEvent.processed == False
            ).all()

            for event in events:
                print(f"[WORKER] Processing: {event.event_type} -> {event.payload}")
                # Simulate sending an email
                time.sleep(1) 
                print(f"[WORKER] Sent email for user data: {event.payload}")
                
                # Mark as processed
                event.processed = True
                db.commit()

        except Exception as e:
            print("Worker error:", e)
        finally:
            db.close()
        
        time.sleep(2) # Poll every 2 seconds

if __name__ == "__main__":
    process_outbox()