from fastapi import APIRouter
from app.models.schemas import ChatMessage
from app.agents.crm_agent import run_agent

router = APIRouter()

@router.post("/")
async def chat(payload: ChatMessage):
    result = await run_agent(payload.message, payload.conversation_history)
    return result
