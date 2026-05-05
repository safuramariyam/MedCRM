# MedCRM — AI-Powered Healthcare CRM

An intelligent CRM system for pharmaceutical sales representatives to log and manage interactions with healthcare professionals (HCPs), powered by LangGraph, Groq LLM, FastAPI, and React.

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────┐
│                    React Frontend                    │
│  Redux Store │ Chat Panel (AI) │ Form Panel + History│
└────────────────────┬────────────────────────────────┘
                     │ HTTP / REST
┌────────────────────▼────────────────────────────────┐
│              FastAPI Backend (Python)                │
│   /api/interactions  │  /api/chat                   │
└────────────────────┬────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────┐
│         LangGraph Agent Workflow                     │
│  ┌──────────────────────────────────────────────┐   │
│  │  User Message → LLM (Groq llama-3.1-8b-instant)      │   │
│  │       ↓                                      │   │
│  │  Tool Selection → Tool Execution             │   │
│  │       ↓                                      │   │
│  │  DB Operation → AI Response                  │   │
│  └──────────────────────────────────────────────┘   │
└────────────────────┬────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────┐
│          PostgreSQL / MySQL Database                 │
└─────────────────────────────────────────────────────┘
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Redux Toolkit, Vite, CSS Modules |
| Font | Google Inter |
| Backend | Python 3.11+, FastAPI |
| AI Framework | **LangGraph** |
| LLM | **Groq API** — `llama-3.1-8b-instant` |
| Database | PostgreSQL (or MySQL) |
| ORM | SQLAlchemy |

---

## 🤖 LangGraph Agent & Tools

The AI agent uses a **ReAct-style loop** with LangGraph:

```
User Input → Agent Node → Tool Selection → Tool Node → Agent Node → Response
```

### 5 Tools Implemented:

| # | Tool | Description |
|---|------|-------------|
| 1 | `log_interaction` | Extracts and saves a new HCP interaction from natural language |
| 2 | `edit_interaction` | Updates an existing interaction record |
| 3 | `search_interactions` | Searches HCPs by name or product |
| 4 | `schedule_followup` | Sets or updates follow-up dates |
| 5 | `generate_summary` | Summarizes interactions for a time period |

---

## 📁 Project Structure

```
medcrm/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Sidebar.jsx          # Navigation + stats
│   │   │   ├── ChatPanel.jsx        # AI chat interface
│   │   │   └── FormPanel.jsx        # Structured form + history
│   │   ├── redux/
│   │   │   ├── store.js
│   │   │   ├── interactionsSlice.js
│   │   │   └── chatSlice.js
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
└── backend/
    ├── main.py                      # FastAPI entry point
    ├── requirements.txt
    ├── .env.example
    └── app/
        ├── agents/
        │   └── crm_agent.py         # LangGraph agent + 5 tools
        ├── routes/
        │   ├── interactions.py      # REST CRUD endpoints
        │   └── chat.py              # AI chat endpoint
        ├── models/
        │   ├── interaction.py       # SQLAlchemy model
        │   └── schemas.py           # Pydantic schemas
        └── db/
            └── database.py          # DB connection + session
```

---

## 🚀 Setup & Run

### Prerequisites
- Node.js 18+
- Python 3.11+
- PostgreSQL running locally

### 1. Database Setup

```sql
CREATE DATABASE medcrm;
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env:
#   DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/medcrm
#   GROQ_API_KEY=your_groq_api_key_here
#   GROQ_MODEL=llama-3.1-8b-instant

# Start the backend
uvicorn main:app --reload --port 8000
```

Backend runs at: http://localhost:8000
API Docs at: http://localhost:8000/docs

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: http://localhost:3000

---

## 🔑 Getting a Groq API Key

1. Go to https://console.groq.com
2. Sign up / Log in
3. Go to API Keys → Create API Key
4. Copy key into your `.env` file

---

## 💡 Example AI Interactions

**Logging a meeting:**
> "Met Dr. Priya Sharma at Kokilaben Hospital today. We discussed Metformin XR for her diabetic patients. She wants samples next week."

**Searching:**
> "Show me all meetings with Dr. Sharma"

**Follow-up:**
> "Schedule a follow-up with interaction #3 for next Friday"

**Summary:**
> "Give me a summary of my interactions this week"

**Editing:**
> "Update interaction #2, change the outcome to 'Doctor approved prescription'"

---

## 📡 API Endpoints

### Interactions (REST)
- `GET /api/interactions/` — List all interactions
- `POST /api/interactions/` — Create interaction
- `GET /api/interactions/{id}` — Get single interaction
- `PUT /api/interactions/{id}` — Update interaction
- `DELETE /api/interactions/{id}` — Delete interaction

### Chat (AI)
- `POST /api/chat/` — Send message to LangGraph agent

```json
{
  "message": "Met Dr. Khan today about asthma medication",
  "conversation_history": []
}
```

---

## 🔧 Environment Variables

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `GROQ_API_KEY` | Your Groq API key |
| `GROQ_MODEL` | Model name (default: `llama-3.1-8b-instant`) |

---

## 🎥 Demo Walkthrough (for Video)

1. Show the split UI: Chat (left) + Structured Form (right)
2. Demonstrate natural language logging via chat
3. Show tool badges appearing (LangGraph tools fired)
4. Use the structured form for manual entry
5. Browse interaction history with expand/collapse
6. Demo search: "Show meetings with Dr. [name]"
7. Demo follow-up scheduling via chat
8. Demo weekly summary generation
9. Show FastAPI `/docs` → all endpoints
10. Briefly walk through `crm_agent.py` → LangGraph graph + 5 tools
