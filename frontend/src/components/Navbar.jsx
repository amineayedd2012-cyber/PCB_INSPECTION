import { useEffect, useState } from 'react'

export default function Navbar({ currentPage, setPage, machineStatus, unreadCount, notifications, markAllRead, theme, toggleTheme }) {
  const [showNotifications, setShowNotifications] = useState(false)
  const [clock, setClock] = useState(new Date())
  const [backendHealth, setBackendHealth] = useState('unknown')

  useEffect(() => {
    const timer = setInterval(() => setClock(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    checkBackendHealth()
    const timer = setInterval(checkBackendHealth, 30000)
    return () => clearInterval(timer)
  }, [])

  async function checkBackendHealth() {
    try {
      const res = await fetch('http://localhost:8000/health')
      const data = await res.json()
      setBackendHealth(data.models_loaded.composant && data.models_loaded.soudure ? 'ready' : 'incomplete')
    } catch {
      setBackendHealth('error')
    }
  }

  const statusConfig = {
    'EN ATTENTE': { color: '#f59e0b', icon: '⏸️', pulse: false },
    'EN MARCHE': { color: '#22c55e', icon: '▶️', pulse: true },
    'INSPECTION': { color: '#00d4ff', icon: '🔍', pulse: true },
    'ERREUR': { color: '#ef4444', icon: '⚠️', pulse: true },
  }

  const healthConfig = {
    'ready': '#22c55e',
    'incomplete': '#f59e0b',
    'error': '#ef4444',
    'unknown': '#94a3b8'
  }

  const config = statusConfig[machineStatus] || statusConfig['EN ATTENTE']

  return (
    <nav style={{
      background: 'linear-gradient(90deg, rgba(15, 23, 42, 0.95), rgba(30, 41, 59, 0.95))',
      backdropFilter: 'blur(8px)',
      padding: '0 28px',
      height: '64px',
      display: 'flex',
      alignItems: 'center',
      gap: '16px',
      borderBottom: '1px solid var(--border)',
      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.4)',
      position: 'sticky',
      top: 0,
      zIndex: 1000,
    }}>
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginRight: 'auto' }}>
        <div style={{
          width: 40,
          height: 40,
          borderRadius: 12,
          background: 'linear-gradient(135deg, var(--cyan), var(--cyan-dim))',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 20,
          fontWeight: 700,
        }}>
          🔬
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: '16px', letterSpacing: '0.5px', lineHeight: 1 }}>
            PCB Inspector
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-3)', lineHeight: 1 }}>
            Vision Inspection
          </div>
        </div>
      </div>

      {/* Clock */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 4,
        paddingLeft: 24,
        borderLeft: '1px solid var(--border)',
      }}>
        <div style={{
          fontFamily: 'monospace',
          fontSize: '18px',
          fontWeight: 700,
          color: 'var(--cyan)',
          letterSpacing: '1px',
        }}>
          {clock.toLocaleTimeString('fr-FR')}
        </div>
        <div style={{ fontSize: '11px', color: 'var(--text-3)' }}>
          {clock.toLocaleDateString('fr-FR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}
        </div>
      </div>

      {/* Health Dots */}
      <div style={{
        display: 'flex',
        gap: 8,
        alignItems: 'center',
        paddingLeft: 24,
        borderLeft: '1px solid var(--border)',
      }}>
        <div style={{
          width: 10,
          height: 10,
          borderRadius: '50%',
          background: healthConfig[backendHealth],
          boxShadow: `0 0 8px ${healthConfig[backendHealth]}88`,
        }} title={`Backend: ${backendHealth}`} />
        <div style={{
          width: 10,
          height: 10,
          borderRadius: '50%',
          background: '#22c55e',
          boxShadow: '0 0 8px #22c55e88',
        }} title="Frontend: OK" />
      </div>

      {/* Status */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        background: 'rgba(0, 212, 255, 0.05)',
        padding: '8px 16px',
        borderRadius: 10,
        border: '1px solid var(--border)',
        paddingLeft: 24,
        borderLeft: '1px solid var(--border)',
      }}>
        <div style={{
          width: 8,
          height: 8,
          borderRadius: '50%',
          background: config.color,
          boxShadow: config.pulse ? `0 0 8px ${config.color}` : 'none',
          animation: config.pulse ? 'pulse 1.5s ease-in-out infinite' : 'none',
        }} />
        <span style={{ fontSize: '13px', fontWeight: 600 }}>
          {machineStatus}
        </span>
      </div>

      {/* Notifications */}
      <div style={{ position: 'relative' }}>
        <button
          onClick={() => setShowNotifications(!showNotifications)}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            fontSize: 20,
            position: 'relative',
            opacity: 0.8,
            transition: 'opacity 0.2s',
          }}
          onMouseEnter={(e) => e.target.style.opacity = 1}
          onMouseLeave={(e) => e.target.style.opacity = 0.8}
        >
          🔔
          {unreadCount > 0 && (
            <span style={{
              position: 'absolute',
              top: -8,
              right: -8,
              background: 'var(--red)',
              color: 'white',
              fontSize: '10px',
              fontWeight: 700,
              padding: '2px 6px',
              borderRadius: '10px',
              minWidth: '20px',
              textAlign: 'center',
            }}>
              {unreadCount}
            </span>
          )}
        </button>

        {showNotifications && (
          <div style={{
            position: 'absolute',
            top: '100%',
            right: 0,
            marginTop: 8,
            width: 320,
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: 12,
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.5)',
            zIndex: 1001,
            maxHeight: 400,
            overflowY: 'auto',
          }}>
            <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 600 }}>Notifications</span>
              {unreadCount > 0 && (
                <button
                  onClick={() => { markAllRead(); setShowNotifications(false); }}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--cyan)',
                    cursor: 'pointer',
                    fontSize: '12px',
                    fontWeight: 600,
                  }}
                >
                  Tout marquer lu
                </button>
              )}
            </div>
            <div>
              {notifications.length === 0 ? (
                <div style={{ padding: 16, textAlign: 'center', color: 'var(--text-3)' }}>
                  Aucune notification
                </div>
              ) : (
                notifications.slice(0, 8).map(n => (
                  <div
                    key={n.id}
                    style={{
                      padding: '12px 16px',
                      borderBottom: '1px solid var(--border)',
                      background: n.read ? 'transparent' : 'rgba(0, 212, 255, 0.05)',
                    }}
                  >
                    <div style={{ fontSize: '13px', fontWeight: 600 }}>
                      {n.title || (n.type === 'defect_alert' ? `🚨 Carte ${n.card_id || ''} rejetée` : `✅ Carte ${n.card_id || ''} validée`)}
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-2)', marginTop: 4 }}>
                      {n.message || `${n.defect_count || 0} défaut(s) détecté(s)`}
                    </div>
                    {n.defect_types && (
                      <div style={{ fontSize: '11px', color: 'var(--amber)', marginTop: 3 }}>
                        {n.defect_types}
                      </div>
                    )}
                    <div style={{ fontSize: '11px', color: 'var(--text-3)', marginTop: 4 }}>
                      {n.created_at ? new Date(n.created_at).toLocaleTimeString('fr-FR') : ''}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Theme Toggle */}
      <button
        onClick={toggleTheme}
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          color: 'var(--text-1)',
          padding: '8px 12px',
          borderRadius: 8,
          cursor: 'pointer',
          fontSize: 16,
          transition: 'all 0.2s',
        }}
      >
        {theme === 'dark' ? '☀️' : '🌙'}
      </button>

      {/* Navigation */}
      <div style={{ display: 'flex', gap: 8, paddingLeft: 16, borderLeft: '1px solid var(--border)' }}>
        {[
          { id: 'dashboard', label: '📊 Tableaudebord', key: 'D' },
          { id: 'inspect', label: '🔍 Inspection', key: 'I' },
          { id: 'history', label: '📋 Historique', key: 'H' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setPage(tab.id)}
            style={{
              background: currentPage === tab.id ? 'linear-gradient(135deg, var(--cyan), var(--cyan-dim))' : 'transparent',
              border: `1px solid ${currentPage === tab.id ? 'var(--cyan)' : 'var(--border)'}`,
              color: currentPage === tab.id ? '#060f1e' : 'var(--text-1)',
              padding: '8px 16px',
              borderRadius: 8,
              cursor: 'pointer',
              fontSize: 13,
              fontWeight: 600,
              transition: 'all 0.2s',
              whiteSpace: 'nowrap',
            }}
            title={`${tab.key}`}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </nav>
  )
}
