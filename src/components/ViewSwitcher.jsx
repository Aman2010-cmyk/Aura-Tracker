import { motion } from 'framer-motion';
import useHabitStore from '../store/useHabitStore';

export default function ViewSwitcher() {
  const view = useHabitStore((s) => s.view);
  const setView = useHabitStore((s) => s.setView);
  const darkMode = useHabitStore((s) => s.darkMode);

  const views = [
    { id: 'daily', label: 'Today' },
    { id: 'weekly', label: 'Week' },
    { id: 'monthly', label: 'Month' },
    { id: 'calendar', label: 'Calendar' },
    { id: 'graph', label: 'Trends' },
  ];

  return (
    <div style={{
      display: 'inline-flex', borderRadius: 24, padding: 4, gap: 2,
      background: darkMode ? '#1C1917' : '#F1EEE9',
    }}>
      {views.map((v) => (
        <motion.button
          key={v.id}
          onClick={() => setView(v.id)}
          whileTap={{ scale: 0.95 }}
          style={{
            position: 'relative', padding: '8px 20px', borderRadius: 20,
            fontSize: '0.8rem', fontWeight: 500, border: 'none', cursor: 'pointer',
            fontFamily: 'var(--font-sans)', background: 'transparent',
            color: view === v.id
              ? (darkMode ? '#FAFAF9' : '#1C1917')
              : (darkMode ? '#78716C' : '#A8A29E'),
            transition: 'color 0.2s ease',
          }}
        >
          {view === v.id && (
            <motion.div
              layoutId="viewPill"
              style={{
                position: 'absolute', inset: 0, borderRadius: 20,
                background: darkMode ? '#292524' : '#FFFFFF',
                boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
              }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            />
          )}
          <span style={{ position: 'relative', zIndex: 1 }}>{v.label}</span>
        </motion.button>
      ))}
    </div>
  );
}
