import { motion } from 'framer-motion';

export default function DashboardMockup({ darkMode }) {
  const bg = darkMode ? '#1C1917' : '#FFFFFF';
  const border = darkMode ? '#3F3A36' : '#E5E0D8';
  const textMain = darkMode ? '#FAFAF9' : '#1C1917';
  const textMuted = darkMode ? '#78716C' : '#A8A29E';
  
  const habits = [
    { name: 'Morning Meditation', icon: '🧘', color: { main: '#8B5CF6', soft: darkMode ? 'rgba(139,92,246,0.1)' : '#F5F3FF' }, done: true },
    { name: 'Read 20 Pages', icon: '📚', color: { main: '#6366F1', soft: darkMode ? 'rgba(99,102,241,0.1)' : '#EEF2FF' }, done: true },
    { name: 'Drink Water', icon: '💧', color: { main: '#0EA5E9', soft: darkMode ? 'rgba(14,165,233,0.1)' : '#F0F9FF' }, done: false },
    { name: 'Exercise', icon: '🏃', color: { main: '#10B981', soft: darkMode ? 'rgba(16,185,129,0.1)' : '#ECFDF5' }, done: false }
  ];

  return (
    <div className="mockup-wrapper" style={{ 
      width: '100%', 
      background: darkMode ? '#0C0A09' : '#FAFAF9', 
      border: `1px solid ${border}`,
      borderRadius: 20,
      boxShadow: darkMode ? '0 24px 80px rgba(0,0,0,0.4)' : '0 24px 80px rgba(0,0,0,0.08)',
      fontFamily: 'var(--font-sans)',
      color: textMain,
      textAlign: 'left'
    }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
        <div style={{ fontSize: '1.5rem', fontWeight: 600, fontFamily: 'var(--font-serif)' }}>Aura</div>
        <div style={{ display: 'flex', gap: 8 }}>
          <div style={{ width: 32, height: 32, borderRadius: '50%', background: border }} />
          <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#6366F1' }} />
        </div>
      </div>

      <div className="mockup-grid">
        {/* Left Col: Habits */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {habits.map((h, i) => (
            <div key={i} style={{ 
              display: 'flex', alignItems: 'center', gap: 16, padding: '14px 20px', 
              background: bg, border: `1px solid ${border}`, borderRadius: 16 
            }}>
              <div style={{ 
                width: 36, height: 36, borderRadius: '50%', 
                background: h.done ? h.color.main : (darkMode ? '#292524' : '#F1EEE9'),
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                {h.done && <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '0.9rem', fontWeight: 500 }}>{h.icon} {h.name}</div>
              </div>
              <div style={{ fontSize: '0.7rem', color: textMuted }}>🔥 {3 + i}d</div>
            </div>
          ))}

          {/* Fake Heatmap */}
          <div style={{ background: bg, border: `1px solid ${border}`, borderRadius: 16, padding: 20, marginTop: 12 }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 12, color: textMain }}>Activity Heatmap</div>
            <div style={{ display: 'flex', gap: 4 }}>
              {[...Array(12)].map((_, col) => (
                <div key={col} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {[...Array(5)].map((_, row) => {
                    const active = Math.random() > 0.4;
                    const intensity = Math.floor(Math.random() * 3) + 1;
                    let cellBg = border;
                    if (active) {
                       if (intensity === 1) cellBg = darkMode ? 'rgba(99,102,241,0.3)' : '#A5B4FC';
                       if (intensity === 2) cellBg = darkMode ? 'rgba(99,102,241,0.6)' : '#6366F1';
                       if (intensity === 3) cellBg = darkMode ? '#6366F1' : '#4338CA';
                    }
                    return <div key={row} style={{ width: 12, height: 12, borderRadius: 3, background: cellBg }} />;
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Col: Stats */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Progress Ring Mockup */}
          <div style={{ background: bg, border: `1px solid ${border}`, borderRadius: 16, padding: 20, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ position: 'relative', width: 100, height: 100 }}>
              <svg width="100" height="100" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="40" fill="none" stroke={border} strokeWidth="8" />
                <circle cx="50" cy="50" r="40" fill="none" stroke="#6366F1" strokeWidth="8" strokeDasharray="251" strokeDashoffset="60" strokeLinecap="round" transform="rotate(-90 50 50)" />
              </svg>
              <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ fontSize: '1.25rem', fontWeight: 600 }}>76%</span>
              </div>
            </div>
            <div style={{ fontSize: '0.8rem', fontWeight: 500, marginTop: 12 }}>Today's Progress</div>
          </div>

          {/* Chart Mockup */}
          <div style={{ background: bg, border: `1px solid ${border}`, borderRadius: 16, padding: 20 }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 12 }}>Weekly</div>
            <svg width="100%" height="60" viewBox="0 0 100 60" preserveAspectRatio="none">
              <path d="M0 50 Q 20 20, 40 40 T 80 10 L 100 20" fill="none" stroke="#6366F1" strokeWidth="3" strokeLinecap="round" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
