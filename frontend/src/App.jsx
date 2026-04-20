import { useState, useEffect } from 'react'
import './App.css'
import Navbar from './components/Navbar'
import Dashboard from './pages/Dashboard'
import Inspect from './pages/Inspect'
import History from './pages/History'
import ToastNotification from './components/ToastNotification'
import { supabase } from './supabaseClient'

export default function App() {
  const [currentPage, setCurrentPage] = useState('dashboard')
  const [machineStatus, setMachineStatus] = useState('EN ATTENTE')
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [theme, setTheme] = useState(() => localStorage.getItem('pcb_theme') || 'dark')
  const [toast, setToast] = useState({ visible: false, type: null, title: '', message: '' })

  // Load notifications from Supabase
  useEffect(() => {
    loadNotifications()
    const subscription = supabase?.channel('notifications')
      .on('postgres_changes', 
        { event: 'INSERT', schema: 'public', table: 'notifications' },
        (payload) => {
          const newNotif = payload.new
          setNotifications(prev => [newNotif, ...prev].slice(0, 20))
          if (!newNotif.read) setUnreadCount(prev => prev + 1)
          
          // Build toast with proper fallbacks
          const toastType = newNotif.type === 'defect_alert' ? 'defect' : 'info'
          const toastTitle = newNotif.title || (newNotif.type === 'defect_alert' 
            ? `🚨 Carte ${newNotif.card_id || ''} rejetée` 
            : `✅ Carte ${newNotif.card_id || ''} validée`)
          const toastMessage = newNotif.message || `${newNotif.defect_count || 0} défaut(s)`

          showToast(toastType, toastTitle, toastMessage)
        })
      .subscribe()
    
    return () => subscription?.unsubscribe()
  }, [])

  async function loadNotifications() {
    try {
      if (!supabase) return
      const { data } = await supabase.from('notifications')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(20)
      
      setNotifications(data || [])
      const unread = (data || []).filter(n => !n.read).length
      setUnreadCount(unread)
    } catch (err) {
      console.error('[FRONTEND] ❌ Erreur chargement notifications:', err)
    }
  }

  function showToast(type, title, message) {
    setToast({ visible: true, type, title, message })
    setTimeout(() => setToast({ visible: false, type: null, title: '', message: '' }), 4000)
  }

  async function markAllRead() {
    try {
      if (!supabase) return
      await supabase.from('notifications').update({ read: true }).neq('read', true)
      setUnreadCount(0)
      setNotifications(prev => prev.map(n => ({ ...n, read: true })))
    } catch (err) {
      console.error('[FRONTEND] ❌ Erreur marquage:', err)
    }
  }

  function toggleTheme() {
    const newTheme = theme === 'dark' ? 'light' : 'dark'
    setTheme(newTheme)
    localStorage.setItem('pcb_theme', newTheme)
  }

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (e.key === 'd' || e.key === 'D') setCurrentPage('dashboard')
      if (e.key === 'i' || e.key === 'I') setCurrentPage('inspect')
      if (e.key === 'h' || e.key === 'H') setCurrentPage('history')
    }
    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [])

  const currentContent = {
    dashboard: <Dashboard />,
    inspect: <Inspect setMachineStatus={setMachineStatus} onNotification={showToast} />,
    history: <History />,
  }[currentPage]

  return (
    <div className={`app ${theme}`} style={{
      '--bg-deep': '#060f1e',
      '--bg-card': '#0d1b2e',
      '--bg-input': '#0a1628',
      '--border': '#1e3a5f',
      '--border-glow': '#2a5a8f',
      '--cyan': '#00d4ff',
      '--cyan-dim': '#0891b2',
      '--green': '#22c55e',
      '--red': '#ef4444',
      '--amber': '#f59e0b',
      '--text-1': '#e2e8f0',
      '--text-2': '#94a3b8',
      '--text-3': '#64748b',
    }}>
      <Navbar 
        currentPage={currentPage}
        setPage={setCurrentPage}
        machineStatus={machineStatus}
        unreadCount={unreadCount}
        notifications={notifications}
        markAllRead={markAllRead}
        theme={theme}
        toggleTheme={toggleTheme}
      />
      <main className="page-container">
        {currentContent}
      </main>
      <ToastNotification toast={toast} />
    </div>
  )
}