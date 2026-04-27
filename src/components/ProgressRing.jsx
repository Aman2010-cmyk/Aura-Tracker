import { useMemo } from 'react';
import { motion } from 'framer-motion';
import useHabitStore, { todayStr } from '../store/useHabitStore';

export default function ProgressRing() {
  const habits = useHabitStore((s) => s.habits);
  const darkMode = useHabitStore((s) => s.darkMode);

  const { completed, total, percentage } = useMemo(() => {
    const today = todayStr();
    const dailyHabits = habits.filter(h => h.frequency === 'daily' || h.frequency === 'custom');
    if (dailyHabits.length === 0) return { completed: 0, total: 0, percentage: 0 };
    const done = dailyHabits.filter(h => h.completions.includes(today)).length;
    return { completed: done, total: dailyHabits.length, percentage: Math.round((done / dailyHabits.length) * 100) };
  }, [habits]);

  const size = 140;
  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <motion.div className="card" style={{ padding: 24, display: 'flex', flexDirection: 'column', alignItems: 'center' }}
      initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
      <p style={{ fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: 16, color: darkMode ? '#78716C' : '#A8A29E', fontFamily: 'var(--font-sans)' }}>
        Today's Progress
      </p>
      <div style={{ position: 'relative', width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
          <circle cx={size / 2} cy={size / 2} r={radius} fill="none"
            stroke={darkMode ? '#292524' : '#F1EEE9'} strokeWidth={strokeWidth} />
          <motion.circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#6366F1"
            strokeWidth={strokeWidth} strokeLinecap="round" strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: 0.3 }} />
        </svg>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <motion.span style={{ fontSize: '2rem', fontWeight: 600, fontFamily: 'var(--font-serif)' }}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
            {percentage}%
          </motion.span>
        </div>
      </div>
      <p style={{ marginTop: 12, fontSize: '0.8rem', color: darkMode ? '#78716C' : '#A8A29E' }}>
        {completed} of {total} habits
      </p>
    </motion.div>
  );
}
