import React, { useState } from 'react'
import { useSelector } from 'react-redux'
import { Activity, Brain, Users, Calendar, BarChart3, Settings } from 'lucide-react'
import styles from './Sidebar.module.css'

const navItems = [
  { icon: Activity, label: 'Log Interaction', key: 'log' },
  { icon: Users, label: 'HCP Directory', key: 'hcp' },
  { icon: Calendar, label: 'Follow-ups', key: 'followups' },
  { icon: BarChart3, label: 'Analytics', key: 'analytics' },
  { icon: Settings, label: 'Settings', key: 'settings' },
]

export default function Sidebar({ activeView, onViewChange }) {
  const { items } = useSelector(s => s.interactions)
  const todayCount = items.filter(i => i.date === new Date().toISOString().slice(0, 10)).length

  return (
    <aside className={styles.sidebar}>
      <div className={styles.logo}>
        <div className={styles.logoIcon}>
          <Brain size={20} />
        </div>
        <div>
          <div className={styles.logoTitle}>MedCRM</div>
          <div className={styles.logoSub}>AI-Powered</div>
        </div>
      </div>

      <div className={styles.repCard}>
        <div className={styles.avatar}>SR</div>
        <div>
          <div className={styles.repName}>Sales Rep</div>
          <div className={styles.repRole}>Medical Representative</div>
        </div>
        <div className={styles.statusDot} />
      </div>

      <div className={styles.stats}>
        <div className={styles.stat}>
          <div className={styles.statValue}>{items.length}</div>
          <div className={styles.statLabel}>Total Logs</div>
        </div>
        <div className={styles.stat}>
          <div className={styles.statValue}>{todayCount}</div>
          <div className={styles.statLabel}>Today</div>
        </div>
        <div className={styles.stat}>
          <div className={styles.statValue}>{items.filter(i => i.follow_up_date).length}</div>
          <div className={styles.statLabel}>Follow-ups</div>
        </div>
      </div>

      <nav className={styles.nav}>
        {navItems.map(({ icon: Icon, label, key }) => (
          <button
            key={key}
            className={`${styles.navItem} ${activeView === key ? styles.active : ''}`}
            onClick={() => onViewChange(key)}
          >
            <Icon size={18} />
            <span>{label}</span>
            {activeView === key && <div className={styles.activePill} />}
          </button>
        ))}
      </nav>

      <div className={styles.aiStatus}>
        <div className={styles.aiDot} />
        <span>LangGraph Agent Active</span>
      </div>
    </aside>
  )
}