import { motion, AnimatePresence } from 'framer-motion';
import useHabitStore, { todayStr, CATEGORIES, CATEGORY_COLORS, calculateStreak } from '../store/useHabitStore';

export default function FocusMode() {
  const focusMode = useHabitStore((s) => s.focusMode);
  const toggleFocusMode = useHabitStore((s) => s.toggleFocusMode);
  const habits = useHabitStore((s) => s.habits);
  const toggleCompletion = useHabitStore((s) => s.toggleCompletion);
  const darkMode = useHabitStore((s) => s.darkMode);

  const today = todayStr();
  const dailyHabits = habits.filter(h => h.frequency === 'daily' || h.frequency === 'custom');
  const completed = dailyHabits.filter(h => h.completions.includes(today)).length;
  const total = dailyHabits.length;
  const allDone = total > 0 && completed === total;
  const dateStr = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <AnimatePresence>
      {focusMode && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}
          style={{ position: 'fixed', inset: 0, background: darkMode ? '#0C0A09' : '#F8F6F3', zIndex: 100, display: 'flex', flexDirection: 'column', alignItems: 'center', overflowY: 'auto', padding: '40px 24px' }}>
          <motion.button onClick={toggleFocusMode} whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
            style={{ position: 'absolute', top: 24, right: 24, width: 40, height: 40, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: darkMode ? '#1C1917' : '#F1EEE9', color: '#78716C', border: 'none', cursor: 'pointer', fontSize: 16, zIndex: 10 }}>✕</motion.button>

          <div style={{ width: '100%', maxWidth: 560, paddingTop: 40 }}>
            <motion.div style={{ textAlign: 'center', marginBottom: 48 }} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <p style={{ fontSize: '0.85rem', color: '#78716C', marginBottom: 8 }}>{dateStr}</p>
              <h1 style={{ fontSize: 'clamp(2.5rem, 5vw, 3.5rem)', fontWeight: 600, fontFamily: 'var(--font-serif)', marginBottom: 12, lineHeight: 1.1 }}>
                {allDone ? 'All done ✨' : 'Focus Time'}
              </h1>
              <p style={{ fontSize: '0.85rem', color: '#78716C' }}>
                {allDone ? 'You completed all habits for today. Well done!' : `${completed} of ${total} habits completed`}
              </p>
            </motion.div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {dailyHabits.map((habit, i) => {
                const isCompleted = habit.completions.includes(today);
                const cat = CATEGORIES.find(c => c.id === habit.category);
                const colors = CATEGORY_COLORS[cat?.color] || CATEGORY_COLORS.pink;
                const streak = calculateStreak(habit.completions);
                return (
                  <motion.button key={habit.id} onClick={() => toggleCompletion(habit.id, today)}
                    whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.06 }}
                    style={{
                      width: '100%', display: 'flex', alignItems: 'center', gap: 20, padding: '20px 24px', borderRadius: 16,
                      textAlign: 'left', cursor: 'pointer', fontFamily: 'var(--font-sans)', color: 'inherit', transition: 'all 0.2s ease',
                      border: isCompleted ? `1px solid ${colors.main}` : `1px solid ${darkMode ? '#292524' : '#E5E0D8'}`,
                      background: isCompleted ? (darkMode ? colors.softDark : colors.soft) : (darkMode ? '#1C1917' : '#FFFFFF'),
                    }}>
                    <div style={{
                      width: 48, height: 48, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                      background: isCompleted ? colors.main : (darkMode ? '#292524' : '#F1EEE9'), transition: 'all 0.3s ease',
                    }}>
                      {isCompleted ? (
                        <motion.svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round"
                          initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 25 }}>
                          <polyline points="20 6 9 17 4 12" />
                        </motion.svg>
                      ) : <span style={{ fontSize: '1.25rem' }}>{cat?.icon}</span>}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <h2 style={{ fontSize: '1.2rem', fontWeight: 500, fontFamily: 'var(--font-serif)', opacity: isCompleted ? 0.5 : 1, textDecoration: isCompleted ? 'line-through' : 'none', margin: 0 }}>
                        {habit.name}
                      </h2>
                      {streak > 0 && <p style={{ fontSize: '0.7rem', color: '#78716C', marginTop: 4 }}>🔥 {streak} day streak</p>}
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {total > 0 && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
                style={{ textAlign: 'center', marginTop: 40, fontSize: '0.85rem', fontStyle: 'italic', color: '#78716C', fontFamily: 'var(--font-serif)', lineHeight: 1.6, maxWidth: 400, marginLeft: 'auto', marginRight: 'auto' }}>
                {allDone ? '"We are what we repeatedly do. Excellence, then, is not an act, but a habit." — Aristotle' : '"Small daily improvements are the key to staggering long-term results."'}
              </motion.p>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
