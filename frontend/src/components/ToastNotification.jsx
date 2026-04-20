export default function ToastNotification({ toast }) {
  if (!toast.visible) return null

  const config = {
    success: { bg: '#22c55e', icon: '✅' },
    defect: { bg: '#ef4444', icon: '⚠️' },
    warning: { bg: '#f59e0b', icon: '⚠️' },
    info: { bg: '#00d4ff', icon: 'ℹ️' },
  }

  const c = config[toast.type] || config.info

  return (
    <div style={{
      position: 'fixed',
      bottom: 20,
      right: 20,
      background: c.bg,
      color: 'white',
      padding: '16px 20px',
      borderRadius: 12,
      boxShadow: `0 4px 20px rgba(0, 0, 0, 0.4)`,
      display: 'flex',
      gap: 12,
      alignItems: 'flex-start',
      maxWidth: 400,
      zIndex: 2000,
      animation: 'slideRight 0.3s ease',
    }}>
      <div style={{ fontSize: 20, minWidth: 24 }}>{c.icon}</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 600, fontSize: 14 }}>{toast.title}</div>
        <div style={{ fontSize: 13, opacity: 0.9, marginTop: 4 }}>{toast.message}</div>
      </div>
      <div style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        height: 3,
        background: 'rgba(255, 255, 255, 0.5)',
        width: '100%',
        borderRadius: '0 0 12px 12px',
        animation: 'scaleX 4s linear forwards',
        transformOrigin: 'left',
      }} />
    </div>
  )
}
