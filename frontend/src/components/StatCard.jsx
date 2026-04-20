export default function StatCard({ icon, title, value, subtitle, color }) {
  const colorMap = {
    cyan: 'linear-gradient(135deg, rgba(0, 212, 255, 0.1), rgba(8, 145, 178, 0.1))',
    green: 'linear-gradient(135deg, rgba(34, 197, 94, 0.1), rgba(21, 128, 61, 0.1))',
    red: 'linear-gradient(135deg, rgba(239, 68, 68, 0.1), rgba(185, 28, 28, 0.1))',
    amber: 'linear-gradient(135deg, rgba(245, 158, 11, 0.1), rgba(180, 83, 9, 0.1))',
  }

  const borderColorMap = {
    cyan: 'var(--cyan)',
    green: 'var(--green)',
    red: 'var(--red)',
    amber: 'var(--amber)',
  }

  return (
    <div style={{
      background: 'var(--bg-card)',
      border: `2px solid ${borderColorMap[color] || 'var(--border)'}`,
      borderRadius: 16,
      padding: 24,
      cursor: 'pointer',
      transition: 'all 0.3s ease',
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.transform = 'translateY(-4px)'
      e.currentTarget.style.boxShadow = `0 12px 24px rgba(0, 212, 255, 0.1)`
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.transform = 'translateY(0)'
      e.currentTarget.style.boxShadow = 'none'
    }}>
      <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
        <div style={{
          fontSize: 32,
          minWidth: 50,
          textAlign: 'center',
        }}>
          {icon}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, color: 'var(--text-3)', textTransform: 'uppercase', fontWeight: 600, letterSpacing: 0.5 }}>
            {title}
          </div>
          <div style={{ fontSize: 32, fontWeight: 700, marginTop: 8 }}>
            {value}
          </div>
          {subtitle && (
            <div style={{ fontSize: 12, color: 'var(--text-2)', marginTop: 8 }}>
              {subtitle}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
