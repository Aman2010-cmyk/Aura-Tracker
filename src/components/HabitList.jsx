import { AnimatePresence } from 'framer-motion';
import useHabitStore, { todayStr, getWeekStart, getDaysInRange, CATEGORIES, CATEGORY_COLORS } from '../store/useHabitStore';
import HabitCard from './HabitCard';

export default function HabitList() {
  const habits = useHabitStore((s) => s.habits);
  const view = useHabitStore((s) => s.view);
  const darkMode = useHabitStore((s) => s.darkMode);
  const openCreateModal = useHabitStore((s) => s.openCreateModal);

  if (habits.length === 0) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '64px 24px', textAlign: 'center' }}>
        <div style={{
          width: 80, height: 80, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
          marginBottom: 24, background: darkMode ? '#1C1917' : '#F1EEE9', fontSize: '2rem',
        }}>
          🌿
        </div>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 500, fontFamily: 'var(--font-serif)', marginBottom: 8 }}>
          Begin your journey
        </h2>
        <p style={{ fontSize: '0.875rem', color: darkMode ? '#78716C' : '#A8A29E', maxWidth: 320, marginBottom: 24, lineHeight: 1.6 }}>
          Start building better habits. Add your first one and watch your consistency grow over time.
        </p>
        <button onClick={openCreateModal}
          style={{
            padding: '10px 24px', borderRadius: 24, fontSize: '0.8rem', fontWeight: 500, border: 'none', cursor: 'pointer',
            background: '#6366F1', color: '#fff', fontFamily: 'var(--font-sans)',
            boxShadow: '0 2px 12px rgba(99,102,241,0.3)', transition: 'all 0.2s ease',
          }}>
          Add Your First Habit
        </button>
      </div>
    );
  }

  if (view === 'daily') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <AnimatePresence mode="popLayout">
          {habits.map((habit, i) => <HabitCard key={habit.id} habit={habit} index={i} />)}
        </AnimatePresence>
      </div>
    );
  }

  if (view === 'weekly') {
    const weekStart = getWeekStart();
    const today = todayStr();
    const days = getDaysInRange(weekStart, today);
    const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

    return (
      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'var(--font-sans)' }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left', padding: '14px 16px', fontSize: '0.75rem', fontWeight: 500, color: darkMode ? '#78716C' : '#A8A29E', minWidth: 150 }}>Habit</th>
                {days.map((d, i) => {
                  const isToday = d === today;
                  return (
                    <th key={d} style={{ textAlign: 'center', padding: '14px 8px', fontSize: '0.7rem', fontWeight: 500, color: isToday ? '#6366F1' : (darkMode ? '#78716C' : '#A8A29E'), minWidth: 48 }}>
                      <div>{dayLabels[i] || ''}</div>
                      <div style={{ fontSize: '0.6rem', marginTop: 2, opacity: 0.6 }}>{new Date(d + 'T12:00:00').getDate()}</div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {habits.map((habit) => {
                const cat = CATEGORIES.find(c => c.id === habit.category);
                const colors = CATEGORY_COLORS[cat?.color] || CATEGORY_COLORS.pink;
                return (
                  <tr key={habit.id} style={{ borderTop: `1px solid ${darkMode ? '#292524' : '#F1EEE9'}` }}>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: '0.8rem' }}>{cat?.icon}</span>
                        <span style={{ fontSize: '0.8rem', fontWeight: 500, fontFamily: 'var(--font-serif)' }}>{habit.name}</span>
                      </div>
                    </td>
                    {days.map((d) => {
                      const done = habit.completions.includes(d);
                      return (
                        <td key={d} style={{ textAlign: 'center', padding: '12px 8px' }}>
                          <button onClick={() => useHabitStore.getState().toggleCompletion(habit.id, d)}
                            style={{
                              width: 32, height: 32, borderRadius: '50%', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto',
                              background: done ? colors.main : (darkMode ? '#292524' : '#F1EEE9'),
                              transition: 'all 0.2s ease',
                            }}>
                            {done && (
                              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="20 6 9 17 4 12" />
                              </svg>
                            )}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (view === 'monthly') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {habits.map((habit) => <MonthlyHabitView key={habit.id} habit={habit} />)}
      </div>
    );
  }

  return null;
}

function MonthlyHabitView({ habit }) {
  const darkMode = useHabitStore((s) => s.darkMode);
  const cat = CATEGORIES.find(c => c.id === habit.category);
  const colors = CATEGORY_COLORS[cat?.color] || CATEGORY_COLORS.pink;

  const now = new Date();
  const year = now.getFullYear(), month = now.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const offset = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;

  const cells = [];
  for (let i = 0; i < offset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    cells.push({ day: d, date: dateStr, done: habit.completions.includes(dateStr) });
  }
  const completedDays = cells.filter(c => c?.done).length;
  const percentage = Math.round((completedDays / daysInMonth) * 100);

  return (
    <div className="card" style={{ padding: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: '0.85rem' }}>{cat?.icon}</span>
          <h3 style={{ fontSize: '0.85rem', fontWeight: 500, fontFamily: 'var(--font-serif)', margin: 0 }}>{habit.name}</h3>
        </div>
        <span style={{ fontSize: '0.7rem', color: darkMode ? '#78716C' : '#A8A29E' }}>{percentage}% this month</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4 }}>
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
          <div key={i} style={{ textAlign: 'center', fontSize: '0.6rem', paddingBottom: 4, color: darkMode ? '#78716C' : '#A8A29E' }}>{d}</div>
        ))}
        {cells.map((cell, i) => (
          <div key={i}
            onClick={() => cell && useHabitStore.getState().toggleCompletion(habit.id, cell.date)}
            style={{
              aspectRatio: '1', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '0.6rem', cursor: cell ? 'pointer' : 'default', transition: 'all 0.2s ease',
              background: cell ? (cell.done ? colors.main : (darkMode ? '#292524' : '#F1EEE9')) : 'transparent',
              color: cell?.done ? 'white' : (darkMode ? '#78716C' : '#A8A29E'),
            }}
          >
            {cell?.day}
          </div>
        ))}
      </div>
    </div>
  );
}
