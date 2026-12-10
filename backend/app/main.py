from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, Base
from app import models
from app.routers import auth, users, plans, subscription, admin, studio
import os
from app.limiter import limiter 
from slowapi.errors import RateLimitExceeded
from slowapi import _rate_limit_exceeded_handler
from fastapi.responses import JSONResponse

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
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "https://saas-subscription-system.vercel.app", # <--- ADD YOUR VERCEL URL EXACTLY
    ],
    allow_origin_regex=r"https://.*\.vercel\.app",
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

@app.exception_handler(Exception)
async def catch_all_exception(request: Request, exc: Exception):
    print(f"🔥 BACKEND CRASH: {str(exc)}") # This prints to Render Logs
    return JSONResponse(
        status_code=500,
        content={"detail": str(exc)},
    )