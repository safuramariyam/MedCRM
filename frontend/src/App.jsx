import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchInteractions } from './redux/interactionsSlice'
import Sidebar from './components/Sidebar'
import ChatPanel from './components/ChatPanel'
import FormPanel from './components/FormPanel'
import styles from './App.module.css'

// HCP Directory component
function HCPDirectory() {
  const { items, loading } = useSelector(s => s.interactions)
  const [searchTerm, setSearchTerm] = useState('')

  // Extract unique HCPs from interactions
  const hcps = items.reduce((acc, item) => {
    const existing = acc.find(hcp => hcp.name === item.doctor_name)
    if (!existing) {
      acc.push({
        name: item.doctor_name,
        specialty: item.doctor_specialty || 'Not specified',
        location: item.location || 'Not specified',
        interactions: [item],
        lastInteraction: item.date,
        totalInteractions: 1
      })
    } else {
      existing.interactions.push(item)
      existing.totalInteractions++
      if (new Date(item.date) > new Date(existing.lastInteraction)) {
        existing.lastInteraction = item.date
      }
    }
    return acc
  }, [])

  // Filter HCPs based on search term
  const filteredHcps = hcps.filter(hcp =>
    hcp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    hcp.specialty.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '-'

  if (loading) {
    return (
      <div className={styles.directory}>
        <div className={styles.empty}>Loading healthcare professionals...</div>
      </div>
    )
  }

  return (
    <div className={styles.directory}>
      <div className={styles.header}>
        <div className={styles.headerTitle}>
          <h2>HCP Directory</h2>
          <p>{filteredHcps.length} healthcare professionals</p>
        </div>
        <div className={styles.searchBox}>
          <input
            type="text"
            placeholder="Search by name or specialty..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={styles.searchInput}
          />
        </div>
      </div>

      <div className={styles.hcpList}>
        {filteredHcps.length === 0 ? (
          <div className={styles.empty}>
            {searchTerm ? 'No HCPs found matching your search.' : 'No healthcare professionals logged yet.'}
          </div>
        ) : (
          filteredHcps.map((hcp, index) => (
            <div key={index} className={styles.hcpCard}>
              <div className={styles.hcpHeader}>
                <div className={styles.hcpInfo}>
                  <h3 className={styles.hcpName}>{hcp.name}</h3>
                  <p className={styles.hcpSpecialty}>{hcp.specialty}</p>
                  <p className={styles.hcpLocation}>{hcp.location}</p>
                </div>
                <div className={styles.hcpStats}>
                  <div className={styles.stat}>
                    <span className={styles.statNumber}>{hcp.totalInteractions}</span>
                    <span className={styles.statLabel}>Interactions</span>
                  </div>
                  <div className={styles.stat}>
                    <span className={styles.statNumber}>{formatDate(hcp.lastInteraction)}</span>
                    <span className={styles.statLabel}>Last Contact</span>
                  </div>
                </div>
              </div>

              <div className={styles.hcpProducts}>
                <div className={styles.productsLabel}>Products Discussed:</div>
                <div className={styles.productTags}>
                  {[...new Set(hcp.interactions.map(i => i.product_discussed).filter(Boolean))].map((product, idx) => (
                    <span key={idx} className={styles.productTag}>{product}</span>
                  ))}
                  {[...new Set(hcp.interactions.map(i => i.product_discussed).filter(Boolean))].length === 0 && (
                    <span className={styles.noProducts}>None recorded</span>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

function FollowUps() {
  const { items, loading } = useSelector(s => s.interactions)
  const [filter, setFilter] = useState('all') // all, upcoming, overdue

  if (loading) {
    return (
      <div className={styles.followups}>
        <div className={styles.empty}>Loading follow-ups...</div>
      </div>
    )
  }

  // Get interactions with follow-up dates
  const followUps = items
    .filter(item => item.follow_up_date)
    .map(item => ({
      ...item,
      daysUntil: Math.ceil((new Date(item.follow_up_date) - new Date()) / (1000 * 60 * 60 * 24)),
      isOverdue: new Date(item.follow_up_date) < new Date()
    }))
    .sort((a, b) => new Date(a.follow_up_date) - new Date(b.follow_up_date))

  const filteredFollowUps = followUps.filter(item => {
    if (filter === 'upcoming') return !item.isOverdue
    if (filter === 'overdue') return item.isOverdue
    return true
  })

  const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '-'

  const getStatusColor = (item) => {
    if (item.isOverdue) return 'var(--accent-rose)'
    if (item.daysUntil <= 7) return 'var(--accent-amber)'
    return 'var(--accent-emerald)'
  }

  const getStatusText = (item) => {
    if (item.isOverdue) return `Overdue by ${Math.abs(item.daysUntil)} days`
    if (item.daysUntil === 0) return 'Due today'
    if (item.daysUntil === 1) return 'Due tomorrow'
    return `Due in ${item.daysUntil} days`
  }

  return (
    <div className={styles.followups}>
      <div className={styles.header}>
        <div className={styles.headerTitle}>
          <h2>Follow-ups</h2>
          <p>{filteredFollowUps.length} scheduled follow-ups</p>
        </div>
        <div className={styles.filters}>
          <button
            className={`${styles.filterBtn} ${filter === 'all' ? styles.active : ''}`}
            onClick={() => setFilter('all')}
          >
            All ({followUps.length})
          </button>
          <button
            className={`${styles.filterBtn} ${filter === 'upcoming' ? styles.active : ''}`}
            onClick={() => setFilter('upcoming')}
          >
            Upcoming ({followUps.filter(f => !f.isOverdue).length})
          </button>
          <button
            className={`${styles.filterBtn} ${filter === 'overdue' ? styles.active : ''}`}
            onClick={() => setFilter('overdue')}
          >
            Overdue ({followUps.filter(f => f.isOverdue).length})
          </button>
        </div>
      </div>

      <div className={styles.followupList}>
        {filteredFollowUps.length === 0 ? (
          <div className={styles.empty}>
            {filter === 'all' ? 'No follow-ups scheduled yet.' :
             filter === 'upcoming' ? 'No upcoming follow-ups.' :
             'No overdue follow-ups.'}
          </div>
        ) : (
          filteredFollowUps.map((item, index) => (
            <div key={index} className={styles.followupCard}>
              <div className={styles.followupHeader}>
                <div className={styles.followupInfo}>
                  <h3 className={styles.doctorName}>{item.doctor_name}</h3>
                  <p className={styles.followupDate}>
                    Follow-up: {formatDate(item.follow_up_date)}
                  </p>
                  <p className={styles.followupNotes}>
                    {item.follow_up_notes || 'No notes provided'}
                  </p>
                </div>
                <div className={styles.followupStatus}>
                  <div
                    className={styles.statusIndicator}
                    style={{ backgroundColor: getStatusColor(item) }}
                  />
                  <span className={styles.statusText} style={{ color: getStatusColor(item) }}>
                    {getStatusText(item)}
                  </span>
                </div>
              </div>

              <div className={styles.followupDetails}>
                <div className={styles.detail}>
                  <span>Specialty:</span>
                  <span>{item.doctor_specialty || 'Not specified'}</span>
                </div>
                <div className={styles.detail}>
                  <span>Location:</span>
                  <span>{item.location || 'Not specified'}</span>
                </div>
                <div className={styles.detail}>
                  <span>Product:</span>
                  <span>{item.product_discussed || 'Not specified'}</span>
                </div>
                <div className={styles.detail}>
                  <span>Last Interaction:</span>
                  <span>{formatDate(item.date)}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

function Analytics() {
  const { items, loading } = useSelector(s => s.interactions)

  if (loading) {
    return (
      <div className={styles.analytics}>
        <div className={styles.empty}>Loading analytics...</div>
      </div>
    )
  }

  // Calculate analytics
  const totalInteractions = items.length
  const uniqueDoctors = new Set(items.map(i => i.doctor_name)).size
  const productsDiscussed = [...new Set(items.map(i => i.product_discussed).filter(Boolean))]
  const followUpsScheduled = items.filter(i => i.follow_up_date).length

  // Monthly interactions (last 6 months)
  const monthlyData = {}
  items.forEach(item => {
    const month = new Date(item.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short' })
    monthlyData[month] = (monthlyData[month] || 0) + 1
  })

  // Specialty distribution
  const specialtyData = {}
  items.forEach(item => {
    const specialty = item.doctor_specialty || 'Not specified'
    specialtyData[specialty] = (specialtyData[specialty] || 0) + 1
  })

  // Product performance
  const productData = {}
  items.forEach(item => {
    if (item.product_discussed) {
      productData[item.product_discussed] = (productData[item.product_discussed] || 0) + 1
    }
  })

  return (
    <div className={styles.analytics}>
      <div className={styles.header}>
        <h2>Analytics Dashboard</h2>
        <p>Insights and performance metrics</p>
      </div>

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statIcon}>📊</div>
          <div className={styles.statValue}>{totalInteractions}</div>
          <div className={styles.statLabel}>Total Interactions</div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statIcon}>👥</div>
          <div className={styles.statValue}>{uniqueDoctors}</div>
          <div className={styles.statLabel}>Unique HCPs</div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statIcon}>💊</div>
          <div className={styles.statValue}>{productsDiscussed.length}</div>
          <div className={styles.statLabel}>Products Discussed</div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statIcon}>📅</div>
          <div className={styles.statValue}>{followUpsScheduled}</div>
          <div className={styles.statLabel}>Follow-ups Scheduled</div>
        </div>
      </div>

      <div className={styles.chartsGrid}>
        <div className={styles.chartCard}>
          <h3>Monthly Activity</h3>
          <div className={styles.chart}>
            {Object.entries(monthlyData).length === 0 ? (
              <div className={styles.noData}>No data available</div>
            ) : (
              <div className={styles.barChart}>
                {Object.entries(monthlyData).slice(-6).map(([month, count]) => (
                  <div key={month} className={styles.barItem}>
                    <div className={styles.bar}>
                      <div
                        className={styles.barFill}
                        style={{ height: `${(count / Math.max(...Object.values(monthlyData))) * 100}%` }}
                      />
                    </div>
                    <div className={styles.barLabel}>{month}</div>
                    <div className={styles.barValue}>{count}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className={styles.chartCard}>
          <h3>Specialty Distribution</h3>
          <div className={styles.chart}>
            {Object.entries(specialtyData).length === 0 ? (
              <div className={styles.noData}>No data available</div>
            ) : (
              <div className={styles.pieData}>
                {Object.entries(specialtyData).map(([specialty, count]) => (
                  <div key={specialty} className={styles.pieItem}>
                    <span className={styles.pieLabel}>{specialty}</span>
                    <span className={styles.pieValue}>{count}</span>
                    <div className={styles.pieBar}>
                      <div
                        className={styles.pieFill}
                        style={{ width: `${(count / totalInteractions) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className={styles.chartCard}>
          <h3>Product Performance</h3>
          <div className={styles.chart}>
            {Object.entries(productData).length === 0 ? (
              <div className={styles.noData}>No product data available</div>
            ) : (
              <div className={styles.productList}>
                {Object.entries(productData).map(([product, count]) => (
                  <div key={product} className={styles.productItem}>
                    <span className={styles.productName}>{product}</span>
                    <span className={styles.productCount}>{count} discussions</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className={styles.chartCard}>
          <h3>Outcome Summary</h3>
          <div className={styles.chart}>
            {items.length === 0 ? (
              <div className={styles.noData}>No data available</div>
            ) : (
              <div className={styles.outcomeStats}>
                <div className={styles.outcomeItem}>
                  <span>Positive Outcomes</span>
                  <span>{items.filter(i => i.outcome && i.outcome.toLowerCase().includes('approved')).length}</span>
                </div>
                <div className={styles.outcomeItem}>
                  <span>Pending</span>
                  <span>{items.filter(i => !i.outcome).length}</span>
                </div>
                <div className={styles.outcomeItem}>
                  <span>Other</span>
                  <span>{items.filter(i => i.outcome && !i.outcome.toLowerCase().includes('approved')).length}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function Settings() {
  const [settings, setSettings] = useState({
    repName: 'Sales Rep',
    repRole: 'Medical Representative',
    defaultLocation: '',
    notifications: true,
    autoSave: true,
    theme: 'dark'
  })

  const handleChange = (field, value) => {
    setSettings(prev => ({ ...prev, [field]: value }))
  }

  const handleSave = () => {
    // In a real app, this would save to localStorage or API
    localStorage.setItem('medcrm_settings', JSON.stringify(settings))
    alert('Settings saved successfully!')
  }

  return (
    <div className={styles.settings}>
      <div className={styles.header}>
        <h2>Settings</h2>
        <p>Configure your application preferences</p>
      </div>

      <div className={styles.settingsContent}>
        <div className={styles.settingsSection}>
          <h3>Profile Information</h3>
          <div className={styles.settingGroup}>
            <label className={styles.settingLabel}>Representative Name</label>
            <input
              type="text"
              value={settings.repName}
              onChange={(e) => handleChange('repName', e.target.value)}
              className={styles.settingInput}
            />
          </div>

          <div className={styles.settingGroup}>
            <label className={styles.settingLabel}>Job Title</label>
            <input
              type="text"
              value={settings.repRole}
              onChange={(e) => handleChange('repRole', e.target.value)}
              className={styles.settingInput}
            />
          </div>

          <div className={styles.settingGroup}>
            <label className={styles.settingLabel}>Default Location</label>
            <input
              type="text"
              value={settings.defaultLocation}
              onChange={(e) => handleChange('defaultLocation', e.target.value)}
              placeholder="e.g. Mumbai, India"
              className={styles.settingInput}
            />
          </div>
        </div>

        <div className={styles.settingsSection}>
          <h3>Application Preferences</h3>

          <div className={styles.settingGroup}>
            <label className={styles.settingSwitch}>
              <input
                type="checkbox"
                checked={settings.notifications}
                onChange={(e) => handleChange('notifications', e.target.checked)}
              />
              <span className={styles.switch}></span>
              Enable notifications for follow-ups
            </label>
          </div>

          <div className={styles.settingGroup}>
            <label className={styles.settingSwitch}>
              <input
                type="checkbox"
                checked={settings.autoSave}
                onChange={(e) => handleChange('autoSave', e.target.checked)}
              />
              <span className={styles.switch}></span>
              Auto-save form data
            </label>
          </div>

          <div className={styles.settingGroup}>
            <label className={styles.settingLabel}>Theme</label>
            <select
              value={settings.theme}
              onChange={(e) => handleChange('theme', e.target.value)}
              className={styles.settingSelect}
            >
              <option value="dark">Dark</option>
              <option value="light">Light</option>
            </select>
          </div>
        </div>

        <div className={styles.settingsSection}>
          <h3>API Configuration</h3>
          <div className={styles.settingGroup}>
            <label className={styles.settingLabel}>Groq API Key</label>
            <input
              type="password"
              placeholder="Enter your Groq API key"
              className={styles.settingInput}
            />
            <small className={styles.settingHelp}>
              Get your API key from <a href="https://console.groq.com" target="_blank" rel="noopener noreferrer">console.groq.com</a>
            </small>
          </div>
        </div>

        <div className={styles.settingsActions}>
          <button onClick={handleSave} className={styles.saveButton}>
            Save Settings
          </button>
        </div>
      </div>
    </div>
  )
}

export default function App() {
  const dispatch = useDispatch()
  const [activeView, setActiveView] = useState('log')

  useEffect(() => {
    dispatch(fetchInteractions())
  }, [dispatch])

  const renderMainContent = () => {
    switch (activeView) {
      case 'log':
        return (
          <>
            <ChatPanel />
            <FormPanel />
          </>
        )
      case 'hcp':
        return <HCPDirectory />
      case 'followups':
        return <FollowUps />
      case 'analytics':
        return <Analytics />
      case 'settings':
        return <Settings />
      default:
        return (
          <>
            <ChatPanel />
            <FormPanel />
          </>
        )
    }
  }

  return (
    <div className={styles.app}>
      <Sidebar activeView={activeView} onViewChange={setActiveView} />
      <main className={activeView === 'log' ? styles.main : styles.mainSingle}>
        {renderMainContent()}
      </main>
    </div>
  )
}
