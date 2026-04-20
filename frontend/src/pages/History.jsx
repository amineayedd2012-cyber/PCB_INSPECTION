import { useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export default function History() {
  const [inspections, setInspections] = useState([])
  const [searchText, setSearchText] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [expandedId, setExpandedId] = useState(null)
  const [currentPage, setCurrentPage] = useState(1)
  const pageSize = 20

  useEffect(() => {
    loadHistory()
  }, [])

  async function loadHistory() {
    try {
      const res = await fetch(`${API_URL}/history?limit=200`)
      const data = await res.json()
      setInspections(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error('[FRONTEND] ❌ Erreur:', err)
      setInspections([])
    } finally {
      setLoading(false)
    }
  }

  function filtered() {
    let result = inspections
    if (statusFilter !== 'all') {
      result = result.filter(i => i.status === statusFilter)
    }
    if (searchText) {
      result = result.filter(i => i.card_id.toLowerCase().includes(searchText.toLowerCase()))
    }
    return result
  }

  const filteredList = filtered()
  const pageCount = Math.ceil(filteredList.length / pageSize)
  const pageStart = (currentPage - 1) * pageSize
  const pageEnd = pageStart + pageSize
  const paginated = filteredList.slice(pageStart, pageEnd)

  async function deleteInspection(id) {
    if (!confirm('Supprimer cette inspection?')) return
    try {
      await fetch(`${API_URL}/inspection/${id}`, { method: 'DELETE' })
      setInspections(inspections.filter(i => i.id !== id))
    } catch (err) {
      console.error('[FRONTEND] ❌ Erreur suppression:', err)
    }
  }

  function downloadCSV() {
    const csv = ['ID,Carte,Date,Statut,Défauts,Type,Durée(ms)']
      .concat(
        filteredList.map(i => 
          `${i.id},${i.card_id},"${new Date(i.created_at).toLocaleString('fr-FR')}",${i.status},${i.total_defects},${i.input_type},${i.inspection_duration_ms}`
        )
      )
      .join('\n')
    
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `historique_${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
  }

  if (loading) return <div style={{ color: 'var(--text-2)' }}>Chargement...</div>

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Filters */}
      <div style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: 12,
        padding: 16,
        display: 'grid',
        gridTemplateColumns: 'auto 1fr 1fr auto',
        gap: 16,
        alignItems: 'center',
      }}>
        <input
          type="text"
          placeholder="🔍 Rechercher par ID..."
          value={searchText}
          onChange={(e) => { setSearchText(e.target.value); setCurrentPage(1) }}
          className="input"
          style={{ minWidth: 200 }}
        />
        <div style={{ display: 'flex', gap: 8 }}>
          {['all', 'BONNE', 'REJETEE'].map(status => (
            <button
              key={status}
              onClick={() => { setStatusFilter(status); setCurrentPage(1) }}
              className={`btn ${statusFilter === status ? 'btn-primary' : 'btn-secondary'}`}
              style={{ whiteSpace: 'nowrap', fontSize: 12 }}
            >
              {status === 'all' ? '📋 Tout' : status === 'BONNE' ? '✅ Bonnes' : '❌ Rejetées'}
            </button>
          ))}
        </div>
        <div style={{ textAlign: 'right', fontSize: 12, color: 'var(--text-2)' }}>
          {filteredList.length} résultats
        </div>
        <button onClick={downloadCSV} className="btn btn-secondary" style={{ fontSize: 12 }}>
          📥 CSV
        </button>
      </div>

      {/* Table */}
      <div style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: 12,
        overflow: 'hidden',
      }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ background: 'rgba(0, 212, 255, 0.05)', borderBottom: '2px solid var(--border)' }}>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600 }}>#</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600 }}>ID Carte</th>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600 }}>📅 Date</th>
                <th style={{ padding: '12px 16px', textAlign: 'center', fontWeight: 600 }}>Statut</th>
                <th style={{ padding: '12px 16px', textAlign: 'center', fontWeight: 600 }}>Défauts</th>
                <th style={{ padding: '12px 16px', textAlign: 'center', fontWeight: 600 }}>Durée</th>
                <th style={{ padding: '12px 16px', textAlign: 'center', fontWeight: 600 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginated.map((insp, idx) => (
                <tr
                  key={insp.id}
                  style={{
                    background: idx % 2 === 0 ? 'transparent' : 'rgba(0, 212, 255, 0.02)',
                    borderBottom: '1px solid var(--border)',
                  }}
                >
                  <td style={{ padding: '12px 16px', color: 'var(--text-3)' }}>{pageStart + idx + 1}</td>
                  <td style={{ padding: '12px 16px', fontWeight: 600 }}>{insp.card_id}</td>
                  <td style={{ padding: '12px 16px', color: 'var(--text-2)', fontSize: 12 }}>
                    {new Date(insp.created_at).toLocaleString('fr-FR')}
                  </td>
                  <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                    <span style={{
                      display: 'inline-block',
                      padding: '4px 12px',
                      borderRadius: 4,
                      fontSize: 11,
                      fontWeight: 600,
                      background: insp.status === 'BONNE' ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                      color: insp.status === 'BONNE' ? 'var(--green)' : 'var(--red)',
                    }}>
                      {insp.status}
                    </span>
                  </td>
                  <td style={{
                    padding: '12px 16px',
                    textAlign: 'center',
                    color: insp.total_defects > 0 ? 'var(--red)' : 'var(--green)',
                    fontWeight: 600,
                  }}>
                    {insp.total_defects}
                  </td>
                  <td style={{ padding: '12px 16px', textAlign: 'center', fontSize: 12, color: 'var(--text-2)' }}>
                    {insp.inspection_duration_ms ? `${insp.inspection_duration_ms} ms` : '—'}
                  </td>
                  <td style={{ padding: '12px 16px', textAlign: 'center', display: 'flex', gap: 8, justifyContent: 'center' }}>
                    <button
                      onClick={() => setExpandedId(expandedId === insp.id ? null : insp.id)}
                      className="btn btn-secondary"
                      style={{ padding: '4px 8px', fontSize: 11 }}
                    >
                      👁 Détails
                    </button>
                    <button
                      onClick={() => deleteInspection(insp.id)}
                      className="btn btn-danger"
                      style={{ padding: '4px 8px', fontSize: 11 }}
                    >
                      🗑️
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div style={{
          padding: '16px',
          borderTop: '1px solid var(--border)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: 12,
        }}>
          <button
            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            className="btn btn-secondary"
            style={{ opacity: currentPage === 1 ? 0.5 : 1 }}
          >
            ← Précédent
          </button>
          <div style={{ color: 'var(--text-2)' }}>
            Page {currentPage} de {pageCount || 1} | {filteredList.length} résultats
          </div>
          <button
            onClick={() => setCurrentPage(Math.min(pageCount, currentPage + 1))}
            disabled={currentPage === pageCount}
            className="btn btn-secondary"
            style={{ opacity: currentPage === pageCount ? 0.5 : 1 }}
          >
            Suivant →
          </button>
        </div>
      </div>

      {/* Expanded Details */}
      {expandedId && paginated.find(i => i.id === expandedId) && (() => {
        const insp = paginated.find(i => i.id === expandedId)
        return (
          <div style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: 12,
            padding: 24,
            animation: 'slideUp 0.3s ease',
            display: 'flex',
            flexDirection: 'column',
            gap: 20,
          }}>

            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ fontSize: 20 }}>{insp.status === 'BONNE' ? '✅' : '❌'}</span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>Carte {insp.card_id}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-2)', marginTop: 2 }}>
                    📅 {new Date(insp.created_at).toLocaleString('fr-FR', {
                      weekday: 'long', year: 'numeric', month: 'long',
                      day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit'
                    })}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{
                  padding: '4px 14px',
                  borderRadius: 20,
                  fontSize: 12,
                  fontWeight: 700,
                  background: insp.status === 'BONNE' ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.15)',
                  color: insp.status === 'BONNE' ? 'var(--green)' : 'var(--red)',
                  border: `1px solid ${insp.status === 'BONNE' ? 'var(--green)' : 'var(--red)'}`,
                }}>
                  {insp.status}
                </span>
                <span style={{ fontSize: 12, color: 'var(--text-3)' }}>
                  ⏱ {insp.inspection_duration_ms ?? '—'} ms
                </span>
                <button
                  onClick={() => setExpandedId(null)}
                  style={{
                    background: 'transparent', border: '1px solid var(--border)',
                    color: 'var(--text-2)', borderRadius: 6, padding: '4px 10px',
                    cursor: 'pointer', fontSize: 12,
                  }}
                >✕ Fermer</button>
              </div>
            </div>

            {/* Annotated Images */}
            {(insp.image_component_url || insp.image_solder_url) && (
              <div>
                <div style={{
                  fontSize: 11, fontWeight: 700, textTransform: 'uppercase',
                  letterSpacing: '0.08em', color: 'var(--text-3)', marginBottom: 12,
                }}>📸 Images inspectées</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  {insp.image_component_url && (
                    <div style={{
                      borderRadius: 10, overflow: 'hidden',
                      border: '1px solid var(--border)',
                    }}>
                      <div style={{
                        padding: '8px 12px',
                        background: 'rgba(0,212,255,0.05)',
                        fontSize: 11, fontWeight: 600,
                        borderBottom: '1px solid var(--border)',
                        color: 'var(--text-2)',
                      }}>🔩 Face Composant</div>
                      <img
                        src={insp.image_component_url}
                        alt="Face Composant"
                        style={{ width: '100%', display: 'block', maxHeight: 280, objectFit: 'contain', background: '#000' }}
                      />
                    </div>
                  )}
                  {insp.image_solder_url && (
                    <div style={{
                      borderRadius: 10, overflow: 'hidden',
                      border: '1px solid var(--border)',
                    }}>
                      <div style={{
                        padding: '8px 12px',
                        background: 'rgba(0,212,255,0.05)',
                        fontSize: 11, fontWeight: 600,
                        borderBottom: '1px solid var(--border)',
                        color: 'var(--text-2)',
                      }}>🔧 Face Soudure</div>
                      <img
                        src={insp.image_solder_url}
                        alt="Face Soudure"
                        style={{ width: '100%', display: 'block', maxHeight: 280, objectFit: 'contain', background: '#000' }}
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Defect List */}
            <div>
              <div style={{
                fontSize: 11, fontWeight: 700, textTransform: 'uppercase',
                letterSpacing: '0.08em', color: 'var(--text-3)', marginBottom: 12,
              }}>🔍 Détails des défauts ({insp.defects?.length ?? 0})</div>
              {insp.defects?.length > 0 ? (
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                  <thead>
                    <tr style={{ background: 'rgba(0,212,255,0.05)', borderBottom: '2px solid var(--border)' }}>
                      <th style={{ padding: '8px 12px', textAlign: 'left' }}>#</th>
                      <th style={{ padding: '8px 12px', textAlign: 'left' }}>Défaut</th>
                      <th style={{ padding: '8px 12px', textAlign: 'left' }}>Face</th>
                      <th style={{ padding: '8px 12px', textAlign: 'center' }}>Position</th>
                      <th style={{ padding: '8px 12px', textAlign: 'center' }}>Confiance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {insp.defects.map((d, idx) => {
                      const conf = parseFloat(d.confidence)
                      const color = conf >= 80 ? '#dc2626' : conf >= 50 ? '#d97706' : '#16a34a'
                      return (
                        <tr key={idx} style={{ borderBottom: '1px solid var(--border)' }}>
                          <td style={{ padding: '8px 12px', color: 'var(--text-3)' }}>{idx + 1}</td>
                          <td style={{ padding: '8px 12px', fontWeight: 600 }}>{d.name}</td>
                          <td style={{ padding: '8px 12px', color: 'var(--text-2)' }}>
                            {d.face === 'composant' ? '🔩 Composant' : '🔧 Soudure'}
                          </td>
                          <td style={{ padding: '8px 12px', textAlign: 'center', fontFamily: 'monospace', fontSize: 11, color: 'var(--text-3)' }}>
                            x:{d.x}, y:{d.y}
                          </td>
                          <td style={{ padding: '8px 12px', textAlign: 'center' }}>
                            <span style={{
                              background: `${color}20`, color, border: `1px solid ${color}`,
                              borderRadius: 12, padding: '2px 10px', fontWeight: 700, fontSize: 11,
                            }}>{conf.toFixed(0)}%</span>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              ) : (
                <div style={{
                  padding: 20, textAlign: 'center', color: 'var(--green)',
                  background: 'rgba(34,197,94,0.05)', borderRadius: 8,
                  border: '1px solid rgba(34,197,94,0.2)',
                }}>✅ Aucun défaut détecté — Carte conforme</div>
              )}
            </div>

          </div>
        )
      })()}
    </div>
  )
}
