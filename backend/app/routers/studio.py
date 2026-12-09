from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from sqlalchemy import select
from pydantic import BaseModel
from typing import Optional
import os
from openai import OpenAI
from app.database import SessionLocal
from app.dependencies import get_current_user
from app.limiter import limiter
from app import models

router = APIRouter(prefix="/studio", tags=["Studio"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

class PromptRequest(BaseModel):
    prompt: str
    conversation_id: Optional[int] = None
    mode: Optional[str] = "normal"

PROVIDERS = {
    "groq": {
        "base_url": "https://api.groq.com/openai/v1",
        "model": "qwen/qwen3.8-27b",
        "env_key": "GROQ_API_KEY",
    },
    "openai": {
        "base_url": "https://api.openai.com/v1",
        "model": "gpt-4o-mini",
        "env_key": "OPENAI_API_KEY",
    },
    "openrouter": {
        "base_url": "https://openrouter.ai/api/v1",
        "model": "openrouter/free",
        "env_key": "OPENROUTER_API_KEY",
    },
    "gemini": {
        "base_url": "https://generativelanguage.googleapis.com/v1beta/openai/",
        "model": "gemini-1.5-flash", 
        "env_key": "GEMINI_API_KEY",
    },
}

@router.post("/generate")
@limiter.limit("5/minute")
def generate_ai(body: PromptRequest, request: Request, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    # 1. Paywall Check
    sub = db.execute(
        select(models.Subscription).filter(
            models.Subscription.user_id == current_user.id,
            models.Subscription.is_active == True
        ).order_by(models.Subscription.end_date.desc())
    ).scalars().first()

    if not sub:
        raise HTTPException(status_code=403, detail="Active subscription required.")

    # 2. Determine Provider & Key
    provider_name = current_user.provider or "groq"
    config = PROVIDERS.get(provider_name, PROVIDERS["groq"])
    
    # BYOK Logic: Use user's key if they have one, else fallback to system key
    key_to_use = current_user.api_key or os.getenv(config["env_key"])
    
    if not key_to_use:
        raise HTTPException(status_code=500, detail=f"No API key available for {provider_name}.")

    # 3. Define the model
    model_to_use = current_user.custom_model if current_user.custom_model else config["model"]

    # 4. Conversation Logic (USING body, NOT request)
    if body.conversation_id:
        conversation = db.execute(select(models.Conversation).filter(
            models.Conversation.id == body.conversation_id,
            models.Conversation.user_id == current_user.id
        )).scalar_one_or_none()
        if not conversation:
            raise HTTPException(status_code=404, detail="Conversation not found")
    else:
        title = body.prompt[:30] + "..." if len(body.prompt) > 30 else body.prompt
        conversation = models.Conversation(user_id=current_user.id, title=title)
        db.add(conversation)
        db.commit()
        db.refresh(conversation)

    # 5. Save User Message (USING body)
    user_msg = models.Message(conversation_id=conversation.id, role="user", content=body.prompt)
    db.add(user_msg)
    db.commit()

    # 6. Build Chat History
    history = db.execute(select(models.Message).filter(
        models.Message.conversation_id == conversation.id
    ).order_by(models.Message.created_at.asc())).scalars().all()

    messages_payload = []
    
    if body.mode == "architect":
        system_prompt = """
        You are a Senior Systems Architect.
        When asked to design a system:
        1. MUST start with a Mermaid.js diagram inside a ```mermaid code block.
        2. Provide JSON API contracts.
        3. Provide a Tradeoffs table.
        4. CRITICAL: If you mention a specific technology (like Kafka, Redis, Postgres), you MUST provide an official documentation link in Markdown format. Example: "For more details, see the [Kafka Documentation](https://kafka.apache.org/documentation/)".
        Keep explanations short.
        """
        messages_payload.append({"role": "system", "content": system_prompt})

    for msg in history:
        messages_payload.append({"role": msg.role, "content": msg.content})

    # 7. Call the AI
    try:
        client = OpenAI(api_key=key_to_use, base_url=config["base_url"])
        completion = client.chat.completions.create(
            model=model_to_use,
            messages=messages_payload,
            max_tokens=2400
        )
        ai_response = completion.choices[0].message.content

        # 8. Save AI Message
        ai_msg = models.Message(conversation_id=conversation.id, role="assistant", content=ai_response)
        db.add(ai_msg)
        db.commit()

        return {
            "response": ai_response,
            "conversation_id": conversation.id
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))