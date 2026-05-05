from sqlalchemy import Column, Integer, String, Text, DateTime, Date
from sqlalchemy.sql import func
from app.db.database import Base

class Interaction(Base):
    __tablename__ = "interactions"

    id = Column(Integer, primary_key=True, index=True)
    doctor_name = Column(String(200), nullable=False)
    doctor_specialty = Column(String(200), nullable=True)
    date = Column(Date, nullable=True)
    product_discussed = Column(String(300), nullable=True)
    discussion_notes = Column(Text, nullable=True)
    follow_up_date = Column(Date, nullable=True)
    follow_up_notes = Column(Text, nullable=True)
    outcome = Column(String(300), nullable=True)
    location = Column(String(300), nullable=True)
    rep_name = Column(String(200), nullable=True, default="Sales Rep")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
