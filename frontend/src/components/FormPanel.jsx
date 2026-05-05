import React, { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { createInteraction, deleteInteraction } from '../redux/interactionsSlice'
import { ClipboardList, Plus, Trash2, ChevronDown, Calendar, User, Pill, FileText, MapPin, CheckCircle } from 'lucide-react'
import styles from './FormPanel.module.css'

const INITIAL = {
  doctor_name: '',
  doctor_specialty: '',
  date: new Date().toISOString().slice(0, 10),
  product_discussed: '',
  discussion_notes: '',
  follow_up_date: '',
  follow_up_notes: '',
  outcome: '',
  location: '',
  rep_name: 'Sales Rep',
}

export default function FormPanel() {
  const dispatch = useDispatch()
  const { items, loading } = useSelector(s => s.interactions)
  const [form, setForm] = useState(INITIAL)
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [expandedId, setExpandedId] = useState(null)
  const [activeTab, setActiveTab] = useState('form')

  const handleChange = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.doctor_name) return
    setSubmitting(true)
    try {
      await dispatch(createInteraction(form))
      setSuccess(true)
      setForm(INITIAL)
      setTimeout(() => setSuccess(false), 3000)
    } catch (error) {
      console.error('Error creating interaction:', error)
      // You could add an error state here if needed
    } finally {
      setSubmitting(false)
    }
  }

  const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '-'

  return (
    <div className={styles.panel}>
      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${activeTab === 'form' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('form')}
        >
          <Plus size={14} />
          Log Interaction
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'history' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('history')}
        >
          <ClipboardList size={14} />
          History
          {items.length > 0 && <span className={styles.badge}>{items.length}</span>}
        </button>
      </div>

      {activeTab === 'form' && (
        <div className={styles.formContainer}>
          <div className={styles.formHeader}>
            <div className={styles.formTitle}>Structured Log Entry</div>
            <div className={styles.formSub}>Fill in interaction details manually</div>
          </div>

          {success && (
            <div className={`${styles.successMsg} fade-in`}>
              <CheckCircle size={16} />
              Interaction logged successfully!
            </div>
          )}

          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.fieldGroup}>
              <label className={styles.label}>
                <User size={13} /> Doctor Name *
              </label>
              <input
                name="doctor_name"
                className={styles.input}
                placeholder="e.g. Dr. Priya Sharma"
                value={form.doctor_name}
                onChange={handleChange}
                required
              />
            </div>

            <div className={styles.row}>
              <div className={styles.fieldGroup}>
                <label className={styles.label}>Specialty</label>
                <input
                  name="doctor_specialty"
                  className={styles.input}
                  placeholder="e.g. Cardiologist"
                  value={form.doctor_specialty}
                  onChange={handleChange}
                />
              </div>
              <div className={styles.fieldGroup}>
                <label className={styles.label}>
                  <Calendar size={13} /> Date
                </label>
                <input
                  type="date"
                  name="date"
                  className={styles.input}
                  value={form.date}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.label}>
                <Pill size={13} /> Product Discussed
              </label>
              <input
                name="product_discussed"
                className={styles.input}
                placeholder="e.g. Metformin XR, Losartan 50mg"
                value={form.product_discussed}
                onChange={handleChange}
              />
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.label}>
                <MapPin size={13} /> Location
              </label>
              <input
                name="location"
                className={styles.input}
                placeholder="e.g. Kokilaben Hospital, Mumbai"
                value={form.location}
                onChange={handleChange}
              />
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.label}>
                <FileText size={13} /> Discussion Notes
              </label>
              <textarea
                name="discussion_notes"
                className={styles.textarea}
                placeholder="Key points discussed during the meeting..."
                value={form.discussion_notes}
                onChange={handleChange}
                rows={3}
              />
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.label}>Outcome</label>
              <input
                name="outcome"
                className={styles.input}
                placeholder="e.g. Doctor agreed to try product"
                value={form.outcome}
                onChange={handleChange}
              />
            </div>

            <div className={styles.row}>
              <div className={styles.fieldGroup}>
                <label className={styles.label}>
                  <Calendar size={13} /> Follow-up Date
                </label>
                <input
                  type="date"
                  name="follow_up_date"
                  className={styles.input}
                  value={form.follow_up_date}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className={styles.fieldGroup}>
              <label className={styles.label}>Follow-up Notes</label>
              <input
                name="follow_up_notes"
                className={styles.input}
                placeholder="e.g. Bring sample kit"
                value={form.follow_up_notes}
                onChange={handleChange}
              />
            </div>

            <button type="submit" className={styles.submitBtn} disabled={submitting || !form.doctor_name}>
              {submitting ? (
                <><div className="spinner" /> Saving...</>
              ) : (
                <><Plus size={16} /> Log Interaction</>
              )}
            </button>
          </form>
        </div>
      )}

      {activeTab === 'history' && (
        <div className={styles.historyContainer}>
          <div className={styles.formHeader}>
            <div className={styles.formTitle}>Interaction History</div>
            <div className={styles.formSub}>{items.length} total records</div>
          </div>

          {loading && <div className={styles.empty}>Loading...</div>}
          {!loading && items.length === 0 && (
            <div className={styles.empty}>
              No interactions logged yet. Use the form or chat to get started!
            </div>
          )}

          <div className={styles.list}>
            {items.map(item => (
              <div key={item.id} className={`${styles.card} fade-in`}>
                <div
                  className={styles.cardHeader}
                  onClick={() => setExpandedId(expandedId === item.id ? null : item.id)}
                >
                  <div className={styles.cardMain}>
                    <div className={styles.doctorName}>{item.doctor_name}</div>
                    <div className={styles.cardMeta}>
                      {item.product_discussed && (
                        <span className={styles.productTag}>{item.product_discussed}</span>
                      )}
                      <span className={styles.dateTag}>{formatDate(item.date)}</span>
                    </div>
                  </div>
                  <div className={styles.cardActions}>
                    {item.follow_up_date && (
                      <span className={styles.followUpDot} title={`Follow-up: ${formatDate(item.follow_up_date)}`}>
                        <Calendar size={11} />
                      </span>
                    )}
                    <ChevronDown
                      size={15}
                      className={`${styles.chevron} ${expandedId === item.id ? styles.chevronOpen : ''}`}
                    />
                  </div>
                </div>

                {expandedId === item.id && (
                  <div className={`${styles.cardBody} fade-in`}>
                    {item.doctor_specialty && <div className={styles.detail}><span>Specialty</span><span>{item.doctor_specialty}</span></div>}
                    {item.location && <div className={styles.detail}><span>Location</span><span>{item.location}</span></div>}
                    {item.discussion_notes && (
                      <div className={styles.notes}>{item.discussion_notes}</div>
                    )}
                    {item.outcome && <div className={styles.detail}><span>Outcome</span><span>{item.outcome}</span></div>}
                    {item.follow_up_date && <div className={styles.detail}><span>Follow-up</span><span>{formatDate(item.follow_up_date)}</span></div>}
                    {item.follow_up_notes && <div className={styles.detail}><span>Follow-up Notes</span><span>{item.follow_up_notes}</span></div>}
                    <div className={styles.cardFooter}>
                      <span className={styles.idBadge}>#{item.id}</span>
                      <button
                        className={styles.deleteBtn}
                        onClick={() => dispatch(deleteInteraction(item.id))}
                      >
                        <Trash2 size={13} /> Delete
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
