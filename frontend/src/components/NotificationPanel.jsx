import { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'

export default function NotificationPanel() {
  const [notifications, setNotifications] = useState([])
  const [expandedId, setExpandedId] = useState(null)
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    // Initial fetch
    fetchNotifications()

    // Real-time subscription
    const channel = supabase.channel('notifications-live')
      .on('postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'notifications' },
        (payload) => {
          setNotifications(prev => [payload.new, ...prev])
          // Auto-hide after 10 seconds
          setTimeout(() => removeNotification(payload.new.id), 10000)
        }
      )
      .subscribe()

    return () => supabase.removeChannel(channel)
  }, [])

  const fetchNotifications = async () => {
    try {
      const { data } = await supabase
        .from('notifications')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10)
      setNotifications(data || [])
    } catch (e) {
      console.error('Error fetching notifications:', e)
    }
  }

  const removeNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id))
  }

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical': return '#ef4444'
      case 'warning': return '#f59e0b'
      case 'info': return '#3b82f6'
      default: return '#64748b'
    }
  }

  const getTypeIcon = (type) => {
    switch (type) {
      case 'defect_alert': return '🚨'
      case 'warning': return '⚠️'
      case 'info': return 'ℹ️'
      default: return '📢'
    }
  }

  if (!isVisible || notifications.length === 0) {
    return null
  }

  return (
    <div style={{
      position: 'fixed',
      bottom: 20,
      right: 20,
      maxWidth: 450,
      zIndex: 1000,
      animation: 'slideInUp 0.3s ease'
    }}>
      {/* Header */}
      <div style={{
        background: '#0f172a',
        border: '1px solid #1e3a5f',
        borderRadius: '12px 12px 0 0',
        padding: '14px 18px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: '2px solid #1e3a5f'
      }}>
        <div style={{ fontWeight: 700, color: '#e2e8f0', display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 18 }}>🔔</span>
          Notifications ({notifications.length})
        </div>
        <button onClick={() => setIsVisible(false)} style={{
          background: 'transparent',
          border: 'none',
          color: '#64748b',
          cursor: 'pointer',
          fontSize: 18,
          padding: 0
        }}>✕</button>
      </div>

      {/* Notifications List */}
      <div style={{
        background: '#0f172a',
        border: '1px solid #1e3a5f',
        borderTop: 'none',
        borderRadius: '0 0 12px 12px',
        maxHeight: 500,
        overflowY: 'auto'
      }}>
        {notifications.slice(0, 5).map((notif, idx) => (
          <div key={notif.id} style={{
            borderBottom: idx < 4 ? '1px solid #1e3a5f' : 'none',
            padding: '14px 16px',
            cursor: 'pointer',
            transition: 'all 0.2s',
            background: expandedId === notif.id ? '#1a2741' : 'transparent'
          }}
            onClick={() => setExpandedId(expandedId === notif.id ? null : notif.id)}
            onMouseEnter={e => e.currentTarget.style.background = '#1a2741'}
            onMouseLeave={e => e.currentTarget.style.background = expandedId === notif.id ? '#1a2741' : 'transparent'}
          >
            {/* Header */}
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <span style={{ fontSize: 18, marginTop: 2 }}>
                {getTypeIcon(notif.type)}
              </span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{
                  fontWeight: 600,
                  color: '#fca5a5',
                  fontSize: 14,
                  marginBottom: 4
                }}>
                  {notif.message}
                </div>
                <div style={{
                  color: '#64748b',
                  fontSize: 12,
                  display: 'flex',
                  gap: 12,
                  flexWrap: 'wrap'
                }}>
                  <span>🗂️ {notif.card_id}</span>
                  <span>📊 {notif.defect_count} défaut(s)</span>
                  <span>🕐 {new Date(notif.created_at).toLocaleTimeString('fr-FR')}</span>
                </div>
              </div>
              <span style={{
                fontSize: 12,
                color: '#475569',
                paddingTop: 2
              }}>
                {expandedId === notif.id ? '▼' : '▶'}
              </span>
            </div>

            {/* Expanded Details */}
            {expandedId === notif.id && (
              <div style={{
                marginTop: 12,
                paddingTop: 12,
                borderTop: '1px solid #334155',
                color: '#cbd5e1',
                fontSize: 13,
                lineHeight: 1.6
              }}>
                <div style={{ marginBottom: 8 }}>
                  <strong>Types de défauts:</strong>
                </div>
                <div style={{
                  background: '#0a1a2e',
                  padding: '10px 12px',
                  borderRadius: 6,
                  border: '1px solid #1e3a5f',
                  fontFamily: 'monospace',
                  fontSize: 12,
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word'
                }}>
                  {notif.defect_types || 'N/A'}
                </div>
                <div style={{
                  marginTop: 10,
                  display: 'flex',
                  justifyContent: 'space-between'
                }}>
                  <span style={{ color: '#64748b' }}>
                    Status: <span style={{ color: notif.status === 'delivered' ? '#22c55e' : '#f59e0b' }}>
                      {notif.status}
                    </span>
                  </span>
                  <button onClick={(e) => {
                    e.stopPropagation()
                    removeNotification(notif.id)
                  }} style={{
                    background: 'transparent',
                    border: '1px solid #334155',
                    color: '#64748b',
                    borderRadius: 4,
                    padding: '4px 10px',
                    cursor: 'pointer',
                    fontSize: 12,
                    transition: 'all 0.2s'
                  }}
                    onMouseEnter={e => {
                      e.currentTarget.style.borderColor = '#ef4444'
                      e.currentTarget.style.color = '#ef4444'
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.borderColor = '#334155'
                      e.currentTarget.style.color = '#64748b'
                    }}
                  >
                    Supprimer
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}

        {notifications.length > 5 && (
          <div style={{
            padding: '12px 16px',
            textAlign: 'center',
            color: '#64748b',
            fontSize: 12,
            background: '#1a2741'
          }}>
            +{notifications.length - 5} notification(s) supplémentaire(s)
          </div>
        )}
      </div>

      <style>{`
        @keyframes slideInUp {
          from {
            transform: translateY(100px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  )
}
