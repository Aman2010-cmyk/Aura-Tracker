import { useState } from 'react';
import { motion } from 'framer-motion';
import useHabitStore, { CATEGORIES, CATEGORY_COLORS, todayStr } from '../store/useHabitStore';

export default function FullCalendar() {
  const habits = useHabitStore((s) => s.habits);
  const darkMode = useHabitStore((s) => s.darkMode);
  
  const [currentDate, setCurrentDate] = useState(new Date());
  
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  // Adjust so Monday is first (0) and Sunday is last (6)
  const offset = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;
  
  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const today = () => setCurrentDate(new Date());

  const monthName = currentDate.toLocaleString('default', { month: 'long', year: 'numeric' });

  const cells = [];
  for (let i = 0; i < offset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const dayHabits = habits.filter(h => h.completions.includes(dateStr));
    cells.push({ day: d, date: dateStr, habits: dayHabits });
  }

  const isToday = (dStr) => dStr === todayStr();

  return (
    <motion.div className="card" style={{ padding: 24, overflow: 'auto' }}
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
      
      {/* Calendar Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 600, fontFamily: 'var(--font-serif)', margin: 0 }}>
          {monthName}
        </h2>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={today} style={btnStyle(darkMode)}>Today</button>
          <button onClick={prevMonth} style={btnIconStyle(darkMode)}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18l-6-6 6-6"/></svg>
          </button>
          <button onClick={nextMonth} style={btnIconStyle(darkMode)}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18l6-6-6-6"/></svg>
          </button>
        </div>
      </div>

      {/* Grid */}
      <div className="calendar-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 8 }}>
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => (
          <div key={d} className="calendar-day-label" style={{ textAlign: 'center', fontSize: '0.75rem', fontWeight: 600, color: darkMode ? '#78716C' : '#A8A29E', paddingBottom: 8 }}>
            {d}
          </div>
        ))}
        
        {cells.map((cell, i) => (
          <motion.div key={i}
            className="calendar-cell"
            whileHover={cell ? { scale: 1.02, y: -2 } : {}}
            transition={{ type: 'spring', stiffness: 400 }}
            style={{
            minHeight: 100, borderRadius: 12, padding: 8,
            background: cell ? (darkMode ? '#1C1917' : '#FFFFFF') : 'transparent',
            border: cell ? (isToday(cell.date) ? '2px solid #6366F1' : `1px solid ${darkMode ? '#292524' : '#F1EEE9'}`) : 'none',
            opacity: cell ? 1 : 0.5,
            cursor: cell ? 'pointer' : 'default',
            boxShadow: cell ? '0 4px 12px rgba(0,0,0,0.02)' : 'none',
          }}>
            {cell && (
              <>
                <div style={{ 
                  fontSize: '0.8rem', fontWeight: isToday(cell.date) ? 700 : 500, 
                  color: isToday(cell.date) ? '#6366F1' : (darkMode ? '#FAFAF9' : '#1C1917'),
                  marginBottom: 6 
                }}>
                  {cell.day}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {cell.habits.slice(0, 4).map(h => {
                    const cat = CATEGORIES.find(c => c.id === h.category);
                    const colors = CATEGORY_COLORS[cat?.color] || CATEGORY_COLORS.pink;
                    return (
                      <motion.div key={h.id}
                        className="calendar-habit-tag"
                        whileHover={{ scale: 1.05, x: 2 }}
                        style={{
                        fontSize: '0.65rem', padding: '2px 6px', borderRadius: 4,
                        background: darkMode ? colors.softDark : colors.soft,
                        color: colors.main, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'
                      }}>
                        {cat?.icon} <span>{h.name}</span>
                      </motion.div>
                    )
                  })}
                  {cell.habits.length > 4 && (
                    <div style={{ fontSize: '0.6rem', color: darkMode ? '#78716C' : '#A8A29E', textAlign: 'center', marginTop: 4 }}>
                      +{cell.habits.length - 4} more
                    </div>
                  )}
                </div>
              </>
            )}
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

const btnStyle = (darkMode) => ({
  padding: '6px 16px', borderRadius: 20, fontSize: '0.8rem', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-sans)',
  background: darkMode ? '#292524' : '#F1EEE9', color: darkMode ? '#D6D3D1' : '#57534E',
});

const btnIconStyle = (darkMode) => ({
  width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', cursor: 'pointer',
  background: darkMode ? '#292524' : '#F1EEE9', color: darkMode ? '#D6D3D1' : '#57534E',
});
