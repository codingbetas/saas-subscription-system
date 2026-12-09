# SaaS Subscription System 🚀
A production-grade, full-stack SaaS engine built with a decoupled architecture. Features a modern Next.js frontend, a highly reliable FastAPI backend, and an AI-powered System Design Studio.

**[Live Demo (Frontend)](https://saas-subscription-system.vercel.app)**  
**[API Documentation (Swagger)](https://saas-subscription-system.onrender.com/docs)**

## 📸 Screenshots

### AI System Architect Mode (Mermaid + BYOK)
![AI Studio](./assets/studio.png)

### Billing & Plans (Razorpay)
![Billing and Plans](./assets/billing.png)

## 🧠 AI-Powered System Design Studio  <--- ADD IT HERE
Instead of a generic chatbot, this project features a specialized **System Architect Mode** built with a custom system prompt and Mermaid.js rendering. 

When users ask for a system design, the AI (powered by Groq/OpenAI/Gemini) returns:
1. **Visual Architecture:** A dynamic Mermaid.js diagram rendered in the chat.
2. **API Contracts:** Concrete JSON request/response payloads.
3. **Engineering Tradeoffs:** A markdown table comparing database choices, caching strategies, and messaging queues.
4. **Documentation Links:** Direct links to official documentation for the recommended tools.

*This feature transforms the SaaS from a simple subscription tool into a real engineering learning platform.*

## 🛠️ Tech Stack
- **Frontend:** Next.js 16 (App Router), Tailwind CSS, Framer Motion, Sonner
- **Backend:** FastAPI (Python), SQLAlchemy 2.0, Pydantic v2, Argon2 (Hashing)
- **Database:** PostgreSQL (Neon)
- **Cache/Rate Limiting:** Redis (Upstash)
- **Payments:** Razorpay (Checkout & Webhooks)
- **AI Integration:** Multi-provider routing (Groq, OpenAI, Gemini, OpenRouter) via OpenAI SDK.
- **Deployment:** Vercel (Frontend), Render (Backend & Worker)

## 🧠 Architecture & System Design
This project goes beyond basic CRUD. It implements real-world distributed system patterns:
- **Idempotency Keys:** Custom middleware and database row-level locking prevents users from being double-charged if the network drops and they retry a payment.
- **Transactional Outbox Pattern:** Subscriptions are saved to the database alongside an outbox event in a single atomic transaction. A background worker polls this table to asynchronously simulate sending welcome emails, decoupling the core API from side effects.
- **Webhook-Driven Provisioning:** Access is only granted after a cryptographically verified webhook confirms successful payment from Razorpay.
- **Rate Limiting:** Distributed rate limiting powered by Redis to protect the AI endpoints from abuse.
- **Role-Based Access Control (RBAC):** Strict separation of admin routes (plan creation, system stats) and user routes.

## ✨ Features
- **System Architect Mode:** An AI-powered studio that generates visual system architecture diagrams using Mermaid.js and provides tradeoffs.
- **Bring Your Own Key (BYOK):** Users can plug in their own API keys (Groq, OpenAI, Gemini, OpenRouter) for unlimited AI usage, bypassing system limits.
- **Continuous Chat:** Conversation history is persisted in PostgreSQL so the AI remembers context across sessions.
- **Secure Auth:** Argon2 password hashing and JWT token-based sessions.
- **Dynamic Subscriptions:** Real-time Razorpay checkout, plan upgrades, and expiry tracking.
- **Premium UI:** Sleek Day/Night mode, Framer Motion animations, timeline chat UI, and an interactive Rive mascot that reacts to the AI's state.

## 🚀 How to Run Locally

### Backend
1. `cd backend`
2. `python -m venv venv`
3. `venv\Scripts\activate` (Windows) or `source venv/bin/activate` (Mac/Linux)
4. `pip install -r requirements.txt`
5. Create a `.env` file with your `DATABASE_URL`, `SECRET_KEY`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `GROQ_API_KEY`, and `UPSTASH_REDIS_URL`.
6. `uvicorn app.main:app --reload`

### Worker (Outbox Processor)
1. In a new terminal (with venv active): `python -m app.worker`

### Frontend
1. `cd saas-frontend`
2. `npm install`
3. Create `.env.local` with `NEXT_PUBLIC_API_BASE_URL=http://localhost:8000`
4. `npm run dev`

## 🔮 Future Roadmap
- [ ] Multi-tenant organization support (B2B SaaS).
- [ ] Implement Stripe Connect for creator payouts.
- [ ] Add automated testing (Pytest for backend, Playwright for frontend).