import React, { useState, useRef, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { sendChatMessage, clearChat } from '../redux/chatSlice'
import { fetchInteractions } from '../redux/interactionsSlice'
import { Send, Trash2, Bot, User, Zap, Sparkles } from 'lucide-react'
import styles from './ChatPanel.module.css'

const QUICK_PROMPTS = [
  "Met Dr. Sharma today, discussed Metformin XR for diabetes",
  "Show me interactions from this week",
  "Schedule follow-up with Dr. Khan for next Monday",
  "Summarize my last 7 days of visits",
]

export default function ChatPanel() {
  const dispatch = useDispatch()
  const { messages, loading } = useSelector(s => s.chat)
  const [input, setInput] = useState('')
  const bottomRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const getHistory = () =>
    messages.map(m => ({ role: m.role, content: m.content }))

  const send = async (text) => {
    const msg = text || input.trim()
    if (!msg || loading) return
    setInput('')
    await dispatch(sendChatMessage({ message: msg, history: getHistory() }))
    dispatch(fetchInteractions())
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send()
    }
  }

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <div className={styles.aiAvatar}>
            <Bot size={18} />
          </div>
          <div>
            <div className={styles.headerTitle}>MedRep AI Assistant</div>
            <div className={styles.headerSub}>
              <span className={styles.statusDot} />
              LangGraph · Groq llama-3.1-8b-instant · 5 Tools Active
            </div>
          </div>
        </div>
        <button
          className={styles.clearBtn}
          onClick={() => dispatch(clearChat())}
          title="Clear chat"
        >
          <Trash2 size={15} />
        </button>
      </div>

      <div className={styles.messages}>
        {messages.map((msg, i) => (
          <div key={i} className={`${styles.message} ${styles[msg.role]} fade-in`}>
            <div className={styles.msgAvatar}>
              {msg.role === 'assistant' ? <Bot size={14} /> : <User size={14} />}
            </div>
            <div className={styles.msgBody}>
              <div className={styles.msgContent}>{msg.content}</div>
              {msg.tools_used?.length > 0 && (
                <div className={styles.toolBadges}>
                  <Zap size={11} />
                  {msg.tools_used.map(t => (
                    <span key={t} className={styles.toolBadge}>{t.replace(/_/g, ' ')}</span>
                  ))}
                </div>
              )}
              <div className={styles.msgTime}>
                {msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
              </div>
            </div>
          </div>
        ))}

        {loading && (
          <div className={`${styles.message} ${styles.assistant} fade-in`}>
            <div className={styles.msgAvatar}><Bot size={14} /></div>
            <div className={styles.msgBody}>
              <div className={styles.typing}>
                <span /><span /><span />
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className={styles.quickPrompts}>
        <div className={styles.quickLabel}><Sparkles size={12} /> Quick actions</div>
        <div className={styles.quickList}>
          {QUICK_PROMPTS.map(p => (
            <button
              key={p}
              className={styles.quickBtn}
              onClick={() => send(p)}
              disabled={loading}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.inputArea}>
        <textarea
          ref={inputRef}
          className={styles.input}
          placeholder="Describe your doctor interaction or ask anything..."
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKey}
          rows={2}
          disabled={loading}
        />
        <button
          className={`${styles.sendBtn} ${loading ? styles.loading : ''}`}
          onClick={() => send()}
          disabled={loading || !input.trim()}
        >
          {loading ? <div className="spinner" /> : <Send size={18} />}
        </button>
      </div>
    </div>
  )
}
