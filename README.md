# SaaS Subscription System 🚀
A production-grade, full-stack SaaS engine built with a decoupled architecture. Features a modern Next.js frontend and a highly reliable FastAPI backend.

**[Live Demo (Frontend)](https://saas-subscription-system.vercel.app)**  
**[API Documentation (Swagger)](https://saas-subscription-system.onrender.com/docs)**

## 📸 Screenshots

### Billing & Plans (Stripe Integration)
![Billing and Plans](./screenshots/billing.png)

### Dashboard & Admin Controls
![Dashboard](./screenshots/dashboard.png)

## 🛠️ Tech Stack
- **Frontend:** Next.js 16 (App Router), Tailwind CSS, Axios, Sonner (Toasts)
- **Backend:** FastAPI (Python), SQLAlchemy 2.0, Pydantic v2, Argon2 (Hashing)
- **Database:** PostgreSQL (Neon)
- **Payments:** Stripe Checkout & Webhooks
- **Deployment:** Vercel (Frontend), Render (Backend & Worker)

## 🧠 Architecture & System Design (The "Senior" Stuff)
This project goes beyond basic CRUD. It implements real-world distributed system patterns:
- **Idempotency Keys:** Custom middleware and row-level locking prevents users from being double-charged if the network drops and they retry a payment.
- **Transactional Outbox Pattern:** Subscriptions are saved to the database alongside an outbox event in a single atomic transaction. A background worker polls this table to asynchronously simulate sending welcome emails, decoupling the core API from side effects.
- **Webhook-Driven Provisioning:** Access is only granted after a cryptographically verified webhook confirms successful payment from Stripe.
- **Role-Based Access Control (RBAC):** Strict separation of admin routes (plan creation, system stats) and user routes.

## ✨ Features
- **Secure Auth:** Argon2 password hashing and JWT token-based sessions.
- **Dynamic Subscriptions:** Real-time Stripe checkout, plan upgrades, and expiry tracking.
- **Admin Dashboard:** Private interface for administrators to create plans and view platform metrics.
- **Modern UI:** A sleek, dark-mode glassmorphism design built with Tailwind CSS.

## 🚀 How to Run Locally

### Backend
1. `cd backend`
2. `python -m venv venv`
3. `venv\Scripts\activate` (Windows) or `source venv/bin/activate` (Mac/Linux)
4. `pip install -r requirements.txt`
5. Create a `.env` file with your `DATABASE_URL`, `SECRET_KEY`, and Stripe keys.
6. `uvicorn app.main:app --reload`

### Worker (Outbox Processor)
1. In a new terminal (with venv active): `python -m app.worker`

### Frontend
1. `cd saas-frontend`
2. `npm install`
3. Create `.env.local` with `NEXT_PUBLIC_API_BASE_URL=http://localhost:8000`
4. `npm run dev`

## 🔮 Future Roadmap
- [ ] Migrate to Razorpay for native Indian payment support (currently Stripe India is invite-only).
- [ ] Implement Framer Motion for advanced UI animations.
- [ ] Add multi-tenant organization support.