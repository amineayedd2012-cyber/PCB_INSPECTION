export default function DefectBadge({ name, face, position, confidence }) {
  return (
    <div style={{
      background: 'var(--bg-card)',
      border: `3px solid var(--red)`,
      borderRadius: 12,
      padding: 16,
      display: 'flex',
      gap: 12,
      alignItems: 'center',
    }}>
      <div style={{
        minWidth: 50,
        width: 50,
        height: 50,
        background: 'rgba(239, 68, 68, 0.2)',
        borderRadius: 10,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 24,
      }}>
        ❌
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--red)' }}>
          {name}
        </div>
        <div style={{ fontSize: 12, color: 'var(--text-2)', marginTop: 4 }}>
          <div>Face: {face === 'composant' ? 'Composant' : 'Soudure'}</div>
          <div>Position: x{position?.x || 0}, y{position?.y || 0}</div>
        </div>
      </div>
      <div style={{
        textAlign: 'right',
      }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--amber)' }}>
          {confidence}%
        </div>
        <div style={{
          width: 60,
          height: 6,
          background: 'var(--bg-input)',
          borderRadius: 3,
          marginTop: 8,
          overflow: 'hidden',
        }}>
          <div style={{
            width: `${confidence}%`,
            height: '100%',
            background: confidence > 80 ? 'var(--red)' : 'var(--amber)',
            transition: 'width 0.3s ease',
          }} />
        </div>
      </div>
    </div>
  )
}
