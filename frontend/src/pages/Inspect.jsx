import { useState } from 'react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export default function Inspect({ setMachineStatus, onNotification, onInspectionComplete }) {
  const [mode, setMode] = useState('image')
  const [cardId, setCardId] = useState(generateCardId())
  const [compFile, setCompFile] = useState(null)
  const [soldFile, setSoldFile] = useState(null)
  const [confidence, setConfidence] = useState(0.5)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  function generateCardId() {
    return `CARTE-${Date.now()}`
  }

  async function handleInspect(e) {
    e.preventDefault()
    if (!compFile || !soldFile) return

    try {
      setLoading(true)
      setError(null)
      setMachineStatus('INSPECTION')

      const formData = new FormData()
      formData.append('card_id', cardId)
      formData.append('confidence', confidence)
      formData.append('input_type', 'image')
      formData.append('image_component', compFile)
      formData.append('image_solder', soldFile)

      const res = await fetch(`${API_URL}/inspect`, { method: 'POST', body: formData })
      if (!res.ok) throw new Error('Erreur inspection')

      const data = await res.json()
      setResult(data)

      // ✅ FIX : notifier le parent pour rafraîchir l'historique
      onInspectionComplete?.()

      if (data.status === 'BONNE') {
        setMachineStatus('EN MARCHE')
        onNotification?.('success', '✅ Carte Conforme', `${cardId}: Aucun défaut`)
        setTimeout(() => setMachineStatus('EN ATTENTE'), 3000)
      } else {
        setMachineStatus('ERREUR')
        onNotification?.('defect', '⚠️ Défauts Détectés', `${cardId}: ${data.total_defects} défaut(s)`)
        setTimeout(() => setMachineStatus('EN ATTENTE'), 5000)
      }
    } catch (err) {
      console.error('[FRONTEND] ❌ Erreur:', err)
      setError(err.message)
      setMachineStatus('ERREUR')
      setTimeout(() => setMachineStatus('EN ATTENTE'), 3000)
    } finally {
      setLoading(false)
    }
  }

  function handleNewInspection() {
    setResult(null)
    setCompFile(null)
    setSoldFile(null)
    setCardId(generateCardId())
    setError(null)
  }

  const handleFileDrop = (e, setSetter) => {
    e.preventDefault()
    e.stopPropagation()
    const files = e.dataTransfer.files
    if (files.length > 0) setSetter(files[0])
  }

  const UploadZone = ({ label, file, setFile }) => (
    <div
      onDragOver={(e) => { e.preventDefault(); e.currentTarget.style.borderColor = 'var(--cyan)' }}
      onDragLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border)' }}
      onDrop={(e) => { handleFileDrop(e, setFile); e.currentTarget.style.borderColor = 'var(--border)' }}
      onClick={() => document.getElementById(`upload-${label}`).click()}
      style={{
        border: '2px dashed var(--border)',
        borderRadius: 12,
        padding: 32,
        textAlign: 'center',
        cursor: 'pointer',
        transition: 'all 0.2s',
        position: 'relative',
        background: file ? 'rgba(0, 212, 255, 0.05)' : 'transparent',
      }}
    >
      <input
        id={`upload-${label}`}
        type="file"
        accept="image/*"
        onChange={(e) => setFile(e.target.files[0])}
        style={{ display: 'none' }}
      />
      {file ? (
        <>
          <div style={{ fontSize: 56, marginBottom: 8 }}>📷</div>
          <div style={{ fontWeight: 600, marginBottom: 8 }}>{file.name}</div>
          <div style={{ fontSize: 12, color: 'var(--text-3)' }}>
            {(file.size / 1024 / 1024).toFixed(2)} MB
          </div>
          <button
            onClick={(e) => { e.stopPropagation(); setFile(null) }}
            style={{
              position: 'absolute',
              top: 12,
              right: 12,
              background: 'var(--red)',
              color: 'white',
              border: 'none',
              borderRadius: 50,
              width: 28,
              height: 28,
              cursor: 'pointer',
              fontSize: 16,
            }}
          >
            ✕
          </button>
        </>
      ) : (
        <>
          <div style={{ fontSize: 48, marginBottom: 8 }}>📸</div>
          <div style={{ fontWeight: 600 }}>{label}</div>
          <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 8 }}>
            Glissez une image ou cliquez
          </div>
        </>
      )}
    </div>
  )

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

      {/* Settings Bar */}
      <div style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: 12,
        padding: 16,
        display: 'grid',
        gridTemplateColumns: '1fr 1fr 1fr 1fr',
        gap: 16,
        alignItems: 'end',
      }}>
        <div>
          <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)' }}>ID Carte</label>
          <input
            type="text"
            value={cardId}
            onChange={(e) => setCardId(e.target.value)}
            className="input"
            style={{ width: '100%', marginTop: 8 }}
          />
        </div>
        <div>
          <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)' }}>Mode</label>
          <select
            value={mode}
            onChange={(e) => setMode(e.target.value)}
            className="input"
            style={{ width: '100%', marginTop: 8 }}
          >
            <option value="image">📷 Images</option>
            <option value="video">🎥 Vidéo</option>
          </select>
        </div>
        <div>
          <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)' }}>
            Confiance: {Math.round(confidence * 100)}%
          </label>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={confidence}
            onChange={(e) => setConfidence(parseFloat(e.target.value))}
            style={{ width: '100%', marginTop: 8 }}
          />
        </div>
        <button
          onClick={() => setCardId(generateCardId())}
          className="btn btn-secondary"
          style={{ width: '100%' }}
        >
          🔄 Nouveau ID
        </button>
      </div>

      {/* Upload Zones */}
      {!result && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
          <UploadZone label="Face Composant" file={compFile} setFile={setCompFile} />
          <UploadZone label="Face Soudure"   file={soldFile} setFile={setSoldFile} />
        </div>
      )}

      {/* Inspect Button */}
      {!result && (
        <button
          onClick={handleInspect}
          disabled={!compFile || !soldFile || loading}
          className="btn btn-primary"
          style={{ width: '100%', padding: '16px 24px', fontSize: 16, fontWeight: 700 }}
        >
          {loading ? '⏳ Analyse en cours...' : "▶ LANCER L'INSPECTION"}
        </button>
      )}

      {/* Error */}
      {error && (
        <div style={{
          background: 'rgba(239, 68, 68, 0.1)',
          border: '1px solid var(--red)',
          borderRadius: 8,
          padding: 16,
          color: 'var(--red)',
        }}>
          ❌ {error}
        </div>
      )}

      {/* Result */}
      {result && (
        <div style={{
          background: result.status === 'BONNE' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
          border: `2px solid ${result.status === 'BONNE' ? 'var(--green)' : 'var(--red)'}`,
          borderRadius: 12,
          padding: 32,
          textAlign: 'center',
        }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>
            {result.status === 'BONNE' ? '✅' : '❌'}
          </div>
          <div style={{ fontSize: 24, fontWeight: 700, marginBottom: 8 }}>
            Carte {result.status === 'BONNE' ? 'CONFORME' : 'DÉFECTUEUSE'}
          </div>
          <div style={{ fontSize: 14, color: 'var(--text-2)', marginBottom: 16 }}>
            {result.total_defects} défaut{result.total_defects !== 1 ? 's' : ''} détecté{result.total_defects !== 1 ? 's' : ''}
          </div>

          {/* Annotated images */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
            {result.image_component_url && (
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 8 }}>📷 Composant</div>
                <img
                  src={result.image_component_url}
                  alt="Composant"
                  style={{ borderRadius: 8, maxWidth: '100%', border: '1px solid var(--border)' }}
                />
              </div>
            )}
            {result.image_solder_url && (
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 8 }}>🔧 Soudure</div>
                <img
                  src={result.image_solder_url}
                  alt="Soudure"
                  style={{ borderRadius: 8, maxWidth: '100%', border: '1px solid var(--border)' }}
                />
              </div>
            )}
          </div>

          {/* Defect list */}
          {result.defects && result.defects.length > 0 && (
            <div style={{ marginBottom: 24, textAlign: 'left' }}>
              <div style={{
                fontWeight: 700,
                marginBottom: 14,
                fontSize: 13,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: 'var(--text-2)',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}>
                <span style={{
                  display: 'inline-block',
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: '#ef4444',
                  boxShadow: '0 0 6px rgba(239,68,68,0.7)',
                }} />
                {result.defects.length} Défaut{result.defects.length > 1 ? 's' : ''} Détecté{result.defects.length > 1 ? 's' : ''}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 280, overflowY: 'auto', paddingRight: 4 }}>
                {result.defects.map((d, i) => {
                  const conf = parseFloat(d.confidence)
                  const severity = conf >= 80 ? 'critical' : conf >= 50 ? 'medium' : 'low'
                  const severityColors = {
                    critical: { border: '#dc2626', badge: '#dc2626', badgeBg: '#fef2f2', badgeText: '#991b1b', dot: '#ef4444' },
                    medium:   { border: '#d97706', badge: '#d97706', badgeBg: '#fffbeb', badgeText: '#92400e', dot: '#f59e0b' },
                    low:      { border: '#16a34a', badge: '#16a34a', badgeBg: '#f0fdf4', badgeText: '#166534', dot: '#22c55e' },
                  }
                  const sc = severityColors[severity]
                  const faceLabel = d.face === 'composant' ? 'Composant' : 'Soudure'
                  const faceIcon  = d.face === 'composant' ? '🔩' : '🔧'

                  return (
                    <div key={i} style={{
                      background: '#ffffff',
                      border: '1px solid #e5e7eb',
                      borderLeft: `4px solid ${sc.border}`,
                      borderRadius: 8,
                      padding: '10px 14px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
                      transition: 'box-shadow 0.2s',
                    }}
                      onMouseEnter={e => e.currentTarget.style.boxShadow = '0 3px 10px rgba(0,0,0,0.13)'}
                      onMouseLeave={e => e.currentTarget.style.boxShadow = '0 1px 4px rgba(0,0,0,0.08)'}
                    >
                      {/* Index */}
                      <span style={{
                        minWidth: 24,
                        height: 24,
                        borderRadius: '50%',
                        background: sc.badgeBg,
                        color: sc.badgeText,
                        fontSize: 11,
                        fontWeight: 700,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        border: `1px solid ${sc.border}`,
                        flexShrink: 0,
                      }}>
                        {i + 1}
                      </span>

                      {/* Defect name */}
                      <span style={{
                        flex: 1,
                        fontWeight: 700,
                        fontSize: 13,
                        color: '#111827',
                        letterSpacing: '0.01em',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}>
                        {d.name}
                      </span>

                      {/* Type badge */}
                      <span style={{
                        background: '#f3f4f6',
                        color: '#374151',
                        fontSize: 11,
                        fontWeight: 600,
                        padding: '3px 8px',
                        borderRadius: 20,
                        border: '1px solid #d1d5db',
                        whiteSpace: 'nowrap',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 4,
                      }}>
                        {faceIcon} {faceLabel}
                      </span>

                      {/* Confidence badge */}
                      <span style={{
                        background: sc.badgeBg,
                        color: sc.badgeText,
                        border: `1px solid ${sc.border}`,
                        fontSize: 12,
                        fontWeight: 700,
                        padding: '3px 10px',
                        borderRadius: 20,
                        whiteSpace: 'nowrap',
                        minWidth: 52,
                        textAlign: 'center',
                      }}>
                        {conf.toFixed(0)}%
                      </span>
                    </div>
                  )
                })}
              </div>

              {/* Legend */}
              <div style={{
                display: 'flex',
                gap: 16,
                marginTop: 12,
                padding: '8px 12px',
                background: '#f9fafb',
                borderRadius: 8,
                border: '1px solid #e5e7eb',
                fontSize: 11,
                color: '#6b7280',
              }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <span style={{ width: 10, height: 10, borderRadius: 2, background: '#dc2626', display: 'inline-block' }} />
                  Critique ≥ 80%
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <span style={{ width: 10, height: 10, borderRadius: 2, background: '#d97706', display: 'inline-block' }} />
                  Moyen 50–79%
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <span style={{ width: 10, height: 10, borderRadius: 2, background: '#16a34a', display: 'inline-block' }} />
                  Faible &lt; 50%
                </span>
              </div>
            </div>
          )}

          {/* Actions */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <button
              onClick={handleNewInspection}
              className="btn btn-secondary"
              style={{ width: '100%' }}
            >
              🔄 Nouvelle inspection
            </button>
            <button
              onClick={() => alert('Rapport téléchargé')}
              className="btn btn-primary"
              style={{ width: '100%' }}
            >
              📥 Rapport
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
