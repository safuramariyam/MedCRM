from pydantic import BaseModel
from typing import Optional
from datetime import date, datetime

class InteractionCreate(BaseModel):
    doctor_name: str
    doctor_specialty: Optional[str] = None
    date: Optional[date] = None
    product_discussed: Optional[str] = None
    discussion_notes: Optional[str] = None
    follow_up_date: Optional[date] = None
    follow_up_notes: Optional[str] = None
    outcome: Optional[str] = None
    location: Optional[str] = None
    rep_name: Optional[str] = "Sales Rep"

class InteractionUpdate(BaseModel):
    doctor_name: Optional[str] = None
    doctor_specialty: Optional[str] = None
    date: Optional[date] = None
    product_discussed: Optional[str] = None
    discussion_notes: Optional[str] = None
    follow_up_date: Optional[date] = None
    follow_up_notes: Optional[str] = None
    outcome: Optional[str] = None
    location: Optional[str] = None
    rep_name: Optional[str] = None

class InteractionResponse(BaseModel):
    id: int
    doctor_name: str
    doctor_specialty: Optional[str]
    date: Optional[date]
    product_discussed: Optional[str]
    discussion_notes: Optional[str]
    follow_up_date: Optional[date]
    follow_up_notes: Optional[str]
    outcome: Optional[str]
    location: Optional[str]
    rep_name: Optional[str]
    created_at: Optional[datetime]
    updated_at: Optional[datetime]

    class Config:
        from_attributes = True

class ChatMessage(BaseModel):
    message: str
    conversation_history: Optional[list] = []
