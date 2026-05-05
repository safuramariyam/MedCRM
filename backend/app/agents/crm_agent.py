import os
import json
from datetime import date, datetime
from typing import Annotated, TypedDict, Optional
from langchain_core.messages import HumanMessage, AIMessage, ToolMessage
from langchain_groq import ChatGroq
from langgraph.graph import StateGraph, END
from langgraph.prebuilt import ToolNode
from langchain_core.tools import tool
from sqlalchemy.orm import Session
from app.models.interaction import Interaction
from app.db.database import SessionLocal
import logging

logger = logging.getLogger(__name__)

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
MODEL_NAME = os.getenv("GROQ_MODEL", "gemma2-9b-it")

# ─────────────────────────────────────────────
# TOOL 1: Log Interaction
# ─────────────────────────────────────────────
@tool
def log_interaction(
    doctor_name: str,
    discussion_notes: str,
    product_discussed: Optional[str] = None,
    doctor_specialty: Optional[str] = None,
    date_of_meeting: Optional[str] = None,
    follow_up_date: Optional[str] = None,
    follow_up_notes: Optional[str] = None,
    outcome: Optional[str] = None,
    location: Optional[str] = None,
    rep_name: Optional[str] = "Sales Rep",
) -> str:
    """
    Log a new interaction/meeting with a doctor (HCP).
    Use this when the user describes a meeting, visit, or interaction with a doctor.
    Extract all available details from the user's message.
    date_of_meeting and follow_up_date should be in YYYY-MM-DD format.
    """
    db: Session = SessionLocal()
    try:
        meeting_date = None
        if date_of_meeting:
            try:
                meeting_date = datetime.strptime(date_of_meeting, "%Y-%m-%d").date()
            except ValueError:
                meeting_date = date.today()
        else:
            meeting_date = date.today()

        fu_date = None
        if follow_up_date:
            try:
                fu_date = datetime.strptime(follow_up_date, "%Y-%m-%d").date()
            except ValueError:
                fu_date = None

        interaction = Interaction(
            doctor_name=doctor_name,
            doctor_specialty=doctor_specialty,
            date=meeting_date,
            product_discussed=product_discussed,
            discussion_notes=discussion_notes,
            follow_up_date=fu_date,
            follow_up_notes=follow_up_notes,
            outcome=outcome,
            location=location,
            rep_name=rep_name,
        )
        db.add(interaction)
        db.commit()
        db.refresh(interaction)
        return json.dumps({
            "success": True,
            "message": f"✅ Interaction with {doctor_name} logged successfully!",
            "interaction_id": interaction.id,
            "doctor_name": doctor_name,
            "date": str(meeting_date),
            "product": product_discussed,
            "follow_up": str(fu_date) if fu_date else None,
        })
    except Exception as e:
        db.rollback()
        logger.error(f"Error logging interaction: {e}")
        return json.dumps({"success": False, "error": str(e)})
    finally:
        db.close()


# ─────────────────────────────────────────────
# TOOL 2: Edit Interaction
# ─────────────────────────────────────────────
@tool
def edit_interaction(
    interaction_id: int,
    doctor_name: Optional[str] = None,
    discussion_notes: Optional[str] = None,
    product_discussed: Optional[str] = None,
    doctor_specialty: Optional[str] = None,
    date_of_meeting: Optional[str] = None,
    follow_up_date: Optional[str] = None,
    follow_up_notes: Optional[str] = None,
    outcome: Optional[str] = None,
    location: Optional[str] = None,
) -> str:
    """
    Edit/update an existing interaction by ID.
    Use this when the user wants to modify, change, or update an existing logged interaction.
    Only provide the fields that need to be updated.
    """
    db: Session = SessionLocal()
    try:
        interaction = db.query(Interaction).filter(Interaction.id == interaction_id).first()
        if not interaction:
            return json.dumps({"success": False, "error": f"Interaction #{interaction_id} not found."})

        if doctor_name: interaction.doctor_name = doctor_name
        if discussion_notes: interaction.discussion_notes = discussion_notes
        if product_discussed: interaction.product_discussed = product_discussed
        if doctor_specialty: interaction.doctor_specialty = doctor_specialty
        if outcome: interaction.outcome = outcome
        if location: interaction.location = location
        if follow_up_notes: interaction.follow_up_notes = follow_up_notes
        if date_of_meeting:
            try:
                interaction.date = datetime.strptime(date_of_meeting, "%Y-%m-%d").date()
            except ValueError:
                pass
        if follow_up_date:
            try:
                interaction.follow_up_date = datetime.strptime(follow_up_date, "%Y-%m-%d").date()
            except ValueError:
                pass

        db.commit()
        return json.dumps({
            "success": True,
            "message": f"✅ Interaction #{interaction_id} updated successfully!",
            "interaction_id": interaction_id,
        })
    except Exception as e:
        db.rollback()
        return json.dumps({"success": False, "error": str(e)})
    finally:
        db.close()


# ─────────────────────────────────────────────
# TOOL 3: Search HCP / Interactions
# ─────────────────────────────────────────────
@tool
def search_interactions(
    doctor_name: Optional[str] = None,
    product: Optional[str] = None,
    limit: int = 10,
) -> str:
    """
    Search for logged interactions by doctor name or product discussed.
    Use this when the user wants to find, view, or retrieve past interactions.
    Returns a list of matching interactions.
    """
    db: Session = SessionLocal()
    try:
        query = db.query(Interaction)
        if doctor_name:
            query = query.filter(Interaction.doctor_name.ilike(f"%{doctor_name}%"))
        if product:
            query = query.filter(Interaction.product_discussed.ilike(f"%{product}%"))
        results = query.order_by(Interaction.created_at.desc()).limit(limit).all()

        interactions = []
        for r in results:
            interactions.append({
                "id": r.id,
                "doctor_name": r.doctor_name,
                "doctor_specialty": r.doctor_specialty,
                "date": str(r.date) if r.date else None,
                "product_discussed": r.product_discussed,
                "discussion_notes": r.discussion_notes,
                "follow_up_date": str(r.follow_up_date) if r.follow_up_date else None,
                "outcome": r.outcome,
            })

        if not interactions:
            return json.dumps({"success": True, "message": "No interactions found matching your criteria.", "interactions": []})

        return json.dumps({
            "success": True,
            "count": len(interactions),
            "interactions": interactions,
        })
    except Exception as e:
        return json.dumps({"success": False, "error": str(e)})
    finally:
        db.close()


# ─────────────────────────────────────────────
# TOOL 4: Schedule Follow-up
# ─────────────────────────────────────────────
@tool
def schedule_followup(
    follow_up_date: str,
    doctor_name: Optional[str] = None,
    interaction_id: Optional[int] = None,
    follow_up_notes: Optional[str] = None,
) -> str:
    """
    Schedule or update a follow-up for an interaction.
    Use when user wants to set a reminder, schedule a follow-up visit, or update follow-up details.
    follow_up_date must be in YYYY-MM-DD format.
    Provide EITHER doctor_name (will find most recent interaction) OR interaction_id.
    IMPORTANT: Never pass a doctor name as interaction_id. If you don't know the ID, use doctor_name instead.
    """
    db: Session = SessionLocal()
    try:
        interaction = None
        if interaction_id is not None:
            interaction = db.query(Interaction).filter(Interaction.id == interaction_id).first()
        elif doctor_name:
            interaction = (
                db.query(Interaction)
                .filter(Interaction.doctor_name.ilike(f"%{doctor_name}%"))
                .order_by(Interaction.created_at.desc())
                .first()
            )
        if not interaction:
            # Last resort: log a new minimal interaction for this doctor and add follow-up
            if doctor_name:
                interaction = Interaction(
                    doctor_name=doctor_name,
                    date=date.today(),
                    rep_name="Sales Rep",
                )
                db.add(interaction)
                db.flush()
            else:
                return json.dumps({"success": False, "error": "Could not find interaction. Please provide a doctor name or interaction ID."})

        try:
            fu_date = datetime.strptime(follow_up_date, "%Y-%m-%d").date()
        except ValueError:
            return json.dumps({"success": False, "error": "Invalid date format. Use YYYY-MM-DD."})

        interaction.follow_up_date = fu_date
        if follow_up_notes:
            interaction.follow_up_notes = follow_up_notes
        db.commit()

        return json.dumps({
            "success": True,
            "message": f"📅 Follow-up scheduled for {follow_up_date} with {interaction.doctor_name}!",
            "interaction_id": interaction.id,
            "doctor_name": interaction.doctor_name,
            "follow_up_date": follow_up_date,
        })
    except Exception as e:
        db.rollback()
        return json.dumps({"success": False, "error": str(e)})
    finally:
        db.close()


# ─────────────────────────────────────────────
# TOOL 5: Generate Summary
# ─────────────────────────────────────────────
@tool
def generate_summary(
    days: Optional[int] = 7,
    doctor_name: Optional[str] = None,
) -> str:
    """
    Generate a summary of recent interactions for a given time period or a specific doctor.
    Use when user asks for a summary, overview, or report of meetings/visits.
    days: number of past days to include (default 7)
    """
    db: Session = SessionLocal()
    try:
        from datetime import timedelta
        cutoff = date.today() - timedelta(days=days)
        query = db.query(Interaction).filter(Interaction.date >= cutoff)
        if doctor_name:
            query = query.filter(Interaction.doctor_name.ilike(f"%{doctor_name}%"))
        interactions = query.order_by(Interaction.date.desc()).all()

        if not interactions:
            return json.dumps({
                "success": True,
                "message": f"No interactions found in the past {days} days.",
                "summary": {},
            })

        doctors = list(set(i.doctor_name for i in interactions))
        products = list(set(i.product_discussed for i in interactions if i.product_discussed))
        follow_ups = [i for i in interactions if i.follow_up_date and i.follow_up_date >= date.today()]

        summary = {
            "total_interactions": len(interactions),
            "doctors_visited": doctors,
            "products_discussed": products,
            "upcoming_follow_ups": len(follow_ups),
            "period_days": days,
            "interactions": [
                {
                    "id": i.id,
                    "doctor": i.doctor_name,
                    "date": str(i.date),
                    "product": i.product_discussed,
                    "outcome": i.outcome,
                }
                for i in interactions[:10]
            ],
        }

        return json.dumps({"success": True, "summary": summary})
    except Exception as e:
        return json.dumps({"success": False, "error": str(e)})
    finally:
        db.close()


# ─────────────────────────────────────────────
# LangGraph Agent
# ─────────────────────────────────────────────
TOOLS = [log_interaction, edit_interaction, search_interactions, schedule_followup, generate_summary]

class AgentState(TypedDict):
    messages: Annotated[list, lambda x, y: x + y]

def build_agent():
    llm = ChatGroq(
        api_key=GROQ_API_KEY,
        model=MODEL_NAME,
        temperature=0,
    )
    llm_with_tools = llm.bind_tools(TOOLS)

    def call_model(state: AgentState):
        messages = state["messages"]
        system_msg = {
            "role": "system",
            "content": (
                "You are MedRep AI, an intelligent assistant for pharmaceutical sales representatives. "
                "You help log, track, and manage interactions with healthcare professionals (HCPs/doctors). "
                "Today's date is " + str(date.today()) + ". "
                "When users describe meetings or interactions, extract all relevant details and use the log_interaction tool. "
                "When users want to find past interactions, use the search_interactions tool. "
                "When users want to update or change an existing interaction, use the edit_interaction tool. "
                "When users want to schedule follow-ups, use the schedule_followup tool with doctor_name — NEVER pass a doctor name as interaction_id. The interaction_id must always be an integer. If you don't know the ID, use doctor_name parameter instead. "
                "When users want a summary or overview, use the generate_summary tool. "
                "Always be helpful, concise, and professional. "
                "After using a tool, provide a clear, friendly confirmation message to the user."
            ),
        }
        response = llm_with_tools.invoke([system_msg] + messages)
        return {"messages": [response]}

    def should_continue(state: AgentState):
        last_message = state["messages"][-1]
        if hasattr(last_message, "tool_calls") and last_message.tool_calls:
            return "tools"
        return END

    tool_node = ToolNode(TOOLS)

    graph = StateGraph(AgentState)
    graph.add_node("agent", call_model)
    graph.add_node("tools", tool_node)
    graph.set_entry_point("agent")
    graph.add_conditional_edges("agent", should_continue, {"tools": "tools", END: END})
    graph.add_edge("tools", "agent")

    return graph.compile()


_agent = None

def get_agent():
    global _agent
    if _agent is None:
        _agent = build_agent()
    return _agent


async def run_agent(user_message: str, conversation_history: list = []) -> dict:
    agent = get_agent()
    messages = []
    for msg in conversation_history[-10:]:
        if msg.get("role") == "user":
            messages.append(HumanMessage(content=msg["content"]))
        elif msg.get("role") == "assistant":
            messages.append(AIMessage(content=msg["content"]))

    messages.append(HumanMessage(content=user_message))

    try:
        result = agent.invoke({"messages": messages})
        final_messages = result["messages"]

        ai_response = ""
        tool_calls_made = []

        for msg in final_messages:
            if isinstance(msg, AIMessage):
                if msg.content:
                    ai_response = msg.content
                if hasattr(msg, "tool_calls") and msg.tool_calls:
                    for tc in msg.tool_calls:
                        tool_calls_made.append(tc.get("name", ""))
            elif isinstance(msg, ToolMessage):
                try:
                    tool_result = json.loads(msg.content)
                    if not ai_response and tool_result.get("message"):
                        ai_response = tool_result["message"]
                except Exception:
                    pass

        if not ai_response:
            ai_response = "I've processed your request. How else can I help?"

        return {
            "response": ai_response,
            "tools_used": tool_calls_made,
            "success": True,
        }
    except Exception as e:
        logger.error(f"Agent error: {e}")
        return {
            "response": f"I encountered an error: {str(e)}. Please try again.",
            "tools_used": [],
            "success": False,
        }