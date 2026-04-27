import { useMemo } from 'react';
import { motion } from 'framer-motion';
import useHabitStore, { calculateStreak, calculateLongestStreak } from '../store/useHabitStore';

export default function Analytics() {
  const habits = useHabitStore((s) => s.habits);
  const darkMode = useHabitStore((s) => s.darkMode);

  const weeklyScore = useMemo(() => useHabitStore.getState().getWeeklyConsistency(), [habits]);
  const insights = useMemo(() => useHabitStore.getState().getSmartInsights(), [habits]);
  const badges = useMemo(() => useHabitStore.getState().getEarnedBadges(), [habits]);

  const { streakData, totalCompletions } = useMemo(() => {
    const data = habits.map(h => ({
      id: h.id,
      name: h.name,
      streak: calculateStreak(h.completions),
      longest: calculateLongestStreak(h.completions),
      rate: useHabitStore.getState().getCompletionRate(h.id, 30),
    })).sort((a, b) => b.streak - a.streak);
    return { streakData: data, totalCompletions: habits.reduce((s, h) => s + h.completions.length, 0) };
  }, [habits]);

  if (habits.length === 0) return null;

  const statColor = darkMode ? '#78716C' : '#A8A29E';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        {[
          { label: 'Weekly Score', value: `${weeklyScore}%`, icon: '📊' },
          { label: 'Active', value: habits.length, icon: '🎯' },
          { label: 'Total Done', value: totalCompletions, icon: '✅' },
          { label: 'Best Streak', value: `${Math.max(...streakData.map(s => s.longest), 0)}d`, icon: '🔥' },
        ].map((stat, i) => (
          <motion.div key={stat.label} className="card" style={{ padding: 16, textAlign: 'center' }}
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
            <span style={{ fontSize: '1.1rem' }}>{stat.icon}</span>
            <p style={{ fontSize: '1.5rem', fontWeight: 600, fontFamily: 'var(--font-serif)', margin: '4px 0 2px' }}>{stat.value}</p>
            <p style={{ fontSize: '0.55rem', textTransform: 'uppercase', letterSpacing: '0.12em', color: statColor }}>{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Completion Bars */}
      <motion.div className="card" style={{ padding: 20 }}
        initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
        <h3 style={{ fontSize: '0.6rem', textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: 16, color: statColor, fontFamily: 'var(--font-sans)', margin: '0 0 16px' }}>
          30-Day Completion
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {streakData.map((s) => (
            <div key={s.id}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 500, fontFamily: 'var(--font-serif)' }}>{s.name}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.7rem', color: statColor }}>
                  {s.streak > 0 && <span>🔥 {s.streak}d</span>}
                  <span style={{ fontWeight: 600, color: '#6366F1' }}>{s.rate}%</span>
                </div>
              </div>
              <div style={{ width: '100%', height: 6, borderRadius: 100, overflow: 'hidden', background: darkMode ? '#292524' : '#F1EEE9' }}>
                <motion.div style={{ height: '100%', borderRadius: 100, background: 'linear-gradient(90deg, #6366F1, #A5B4FC)' }}
                  initial={{ width: 0 }} animate={{ width: `${s.rate}%` }}
                  transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: 0.4 }} />
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Insights */}
      {insights.length > 0 && (
        <motion.div className="card" style={{ padding: 20 }}
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
          <h3 style={{ fontSize: '0.6rem', textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: 14, color: statColor, fontFamily: 'var(--font-sans)', margin: '0 0 14px' }}>
            Insights
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {insights.map((insight, i) => (
              <motion.div key={i}
                style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: 12, borderRadius: 12, background: darkMode ? '#0C0A09' : '#F8F6F3' }}
                initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 + i * 0.08 }}>
                <span style={{ fontSize: '0.85rem', marginTop: 1 }}>
                  {insight.type === 'success' ? '✨' : insight.type === 'motivation' ? '💪' : '💡'}
                </span>
                <p style={{ fontSize: '0.78rem', lineHeight: 1.5, color: darkMode ? '#D6D3D1' : '#57534E', margin: 0 }}>
                  {insight.message}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Badges */}
      {badges.length > 0 && (
        <motion.div className="card" style={{ padding: 20 }}
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
          <h3 style={{ fontSize: '0.6rem', textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: 14, color: statColor, fontFamily: 'var(--font-sans)', margin: '0 0 14px' }}>
            Badges Earned
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {badges.map((badge) => (
              <motion.div key={`${badge.id}-${badge.habitId}`}
                style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 12, borderRadius: 12, background: darkMode ? '#0C0A09' : '#F8F6F3' }}
                initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} whileHover={{ scale: 1.02 }}>
                <span style={{ fontSize: '1.5rem' }}>{badge.icon}</span>
                <div>
                  <p style={{ fontSize: '0.75rem', fontWeight: 600, fontFamily: 'var(--font-serif)', margin: 0 }}>{badge.name}</p>
                  <p style={{ fontSize: '0.6rem', color: statColor, margin: 0 }}>{badge.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
