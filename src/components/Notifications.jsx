import { motion, AnimatePresence } from 'framer-motion';
import useHabitStore from '../store/useHabitStore';

export default function Notifications() {
  const notifications = useHabitStore((s) => s.notifications);
  const darkMode = useHabitStore((s) => s.darkMode);

  return (
    <div style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 200, display: 'flex', flexDirection: 'column', gap: 10, pointerEvents: 'none' }}>
      <AnimatePresence>
        {notifications.map((n) => (
          <motion.div key={n.id}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            style={{
              minWidth: 240, padding: '12px 18px', borderRadius: 12, pointerEvents: 'auto',
              background: darkMode ? '#1C1917' : '#FFFFFF',
              border: `1px solid ${darkMode ? '#3F3A36' : '#E5E0D8'}`,
              boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
              fontFamily: 'var(--font-sans)', fontSize: '0.8rem',
              color: n.type === 'error' ? '#F43F5E' : 'inherit',
            }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ color: n.type === 'success' ? '#10B981' : n.type === 'error' ? '#F43F5E' : '#6366F1' }}>
                {n.type === 'success' ? '✓' : n.type === 'error' ? '✕' : 'ℹ'}
              </span>
              <span>{n.message}</span>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
