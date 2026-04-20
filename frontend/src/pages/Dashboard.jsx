import { useState, useEffect } from 'react'
import StatCard from '../components/StatCard'
import { supabase } from '../supabaseClient'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [recentInspections, setRecentInspections] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadStats()
    const interval = setInterval(loadStats, 10000)
    return () => clearInterval(interval)
  }, [])

  async function loadStats() {
    try {
      const res = await fetch(`${API_URL}/stats`)
      const data = await res.json()
      if (res.ok && data && typeof data.total !== 'undefined') {
        setStats(data)
      } else {
        setStats({ total: 0, bonnes: 0, rejetees: 0, taux_defauts: 0, avg_duration_ms: 0, inspections_by_day: [], today_total: 0, today_bonnes: 0, today_rejetees: 0 })
      }

      if (supabase) {
        const { data: inspections, error } = await supabase.from('inspections')
          .select('*').order('created_at', { ascending: false }).limit(8)
        if (error) console.error('[FRONTEND] Erreur Supabase:', error)
        setRecentInspections(inspections || [])
      }
      setLoading(false)
    } catch (err) {
      console.error('[FRONTEND] ❌ Erreur:', err)
      setTimeout(() => setLoading(false), 500)
    }
  }

  if (loading || !stats) {
    return <div style={{ color: 'var(--text-2)' }}>Chargement...</div>
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 24 }}>
        <StatCard icon="🗂️" title="Total Testées" value={stats.total} color="cyan" subtitle={`Auj: ${stats.today_total}`} />
        <StatCard icon="✅" title="Bonnes" value={stats.bonnes} color="green" subtitle={`Auj: ${stats.today_bonnes}`} />
        <StatCard icon="❌" title="Rejetées" value={stats.rejetees} color="red" subtitle={`Auj: ${stats.today_rejetees}`} />
        <StatCard icon="📊" title="Taux" value={`${stats.taux_defauts}%`} color="amber" subtitle={`Moy: ${Math.round(stats.avg_duration_ms)}ms`} />
      </div>

      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 16, padding: 24 }}>
        <h3>📊 Tendance (30 jours)</h3>
        <div style={{ display: 'flex', gap: 2, height: 150, marginTop: 16, alignItems: 'flex-end' }}>
          {(stats.inspections_by_day || []).slice(0, 30).reverse().map((day, i) => (
            <div key={i} style={{ flex: 1, display: 'flex', gap: 1, alignItems: 'flex-end', height: '100%' }}>
              <div style={{
                width: '50%',
                height: `${(day.bonnes / (day.total || 1)) * 100}%`,
                background: 'var(--green)',
                borderRadius: 2,
              }} title={`${day.date}: ${day.bonnes} bonnes`} />
              <div style={{
                width: '50%',
                height: `${(day.rejetees / (day.total || 1)) * 100}%`,
                background: 'var(--red)',
                borderRadius: 2,
              }} title={`${day.date}: ${day.rejetees} rejetées`} />
            </div>
          ))}
        </div>
      </div>

      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 16, padding: 24 }}>
        <h3>🕐 Récentes</h3>
        <div style={{ marginTop: 16, maxHeight: 400, overflowY: 'auto' }}>
          {recentInspections.map(insp => (
            <div key={insp.id} style={{
              display: 'grid', gridTemplateColumns: '30% 20% 20% 20% 10%',
              gap: 12, padding: 12, borderBottom: '1px solid var(--border)', alignItems: 'center', fontSize: 13
            }}>
              <div style={{ fontWeight: 600 }}>{insp.card_id}</div>
              <div style={{ color: 'var(--text-3)' }}>{new Date(insp.created_at).toLocaleString('fr-FR')}</div>
              <div><span style={{
                background: insp.status === 'BONNE' ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                color: insp.status === 'BONNE' ? 'var(--green)' : 'var(--red)',
                padding: '4px 10px', borderRadius: 4, whiteSpace: 'nowrap'
              }}>
                {insp.status === 'BONNE' ? '✅ BONNE' : '❌ REJET'}
              </span></div>
              <div style={{ color: insp.total_defects > 0 ? 'var(--red)' : 'var(--green)', fontWeight: 600 }}>
                {insp.total_defects} défaut{insp.total_defects !== 1 ? 's' : ''}
              </div>
              <div style={{ fontSize: 20 }}>→</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
