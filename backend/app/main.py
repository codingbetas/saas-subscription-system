from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, Base
from app import models
from app.routers import auth, users, plans, subscription, admin, studio
import os
from app.limiter import limiter 
from slowapi.errors import RateLimitExceeded
from slowapi import _rate_limit_exceeded_handler

app = FastAPI(
    title="SaaS Subscription System",
    description="Full-stack SaaS backend with Stripe, Outbox Pattern, and Idempotency.",
    version="1.0.0"
)

# Setup Limiter
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# 3. Setup CORS
app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"https://.*\.vercel\.app|http://localhost:3000|http://127.0.0.1:3000",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 4. Create Tables
Base.metadata.create_all(bind=engine)

# 5. Include Routers
app.include_router(auth.router)
app.include_router(users.router)
app.include_router(plans.router)
app.include_router(subscription.router)
app.include_router(admin.router)
app.include_router(studio.router)

@app.get("/")
def health_check():
    return {"status": "healthy", "message": "SaaS system running successfully"}