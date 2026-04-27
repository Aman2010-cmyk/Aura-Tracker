import { useMemo } from 'react';
import { motion } from 'framer-motion';
import useHabitStore from '../store/useHabitStore';

export default function Heatmap() {
  const habits = useHabitStore((s) => s.habits);
  const darkMode = useHabitStore((s) => s.darkMode);
  
  // Show more months to make it prominent (4 months instead of 3)
  const heatmapData = useMemo(() => useHabitStore.getState().getHeatmapData(null, 4), [habits]);

  if (habits.length === 0) return null;

  const maxCount = Math.max(...heatmapData.map(d => d.count), 1);
  const getLevel = (count) => {
    if (count === 0) return 0;
    const r = count / maxCount;
    if (r <= 0.25) return 1;
    if (r <= 0.5) return 2;
    if (r <= 0.75) return 3;
    return 4;
  };

  const weeks = [];
  let currentWeek = [];
  const startDay = new Date(heatmapData[0]?.date + 'T12:00:00').getDay();
  const padStart = startDay === 0 ? 6 : startDay - 1;
  
  for (let i = 0; i < padStart; i++) currentWeek.push(null);
  
  heatmapData.forEach((d) => {
    currentWeek.push(d);
    if (currentWeek.length === 7) { 
      weeks.push(currentWeek); 
      currentWeek = []; 
    }
  });
  if (currentWeek.length > 0) weeks.push(currentWeek);

  // Month labels extraction
  const monthLabels = [];
  let lastMonth = -1;
  weeks.forEach((week, index) => {
    const firstValidDay = week.find(d => d !== null);
    if (firstValidDay) {
      const month = new Date(firstValidDay.date + 'T12:00:00').getMonth();
      if (month !== lastMonth) {
        monthLabels.push({ index, label: new Date(firstValidDay.date + 'T12:00:00').toLocaleString('default', { month: 'short' }) });
        lastMonth = month;
      }
    }
  });

  return (
    <motion.div className="card" style={{ padding: '24px 28px' }}
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }}>
      
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <h3 style={{ fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.15em', color: darkMode ? '#FAFAF9' : '#1C1917', fontFamily: 'var(--font-sans)', margin: 0 }}>
          Activity Heatmap
        </h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.65rem', color: darkMode ? '#78716C' : '#A8A29E', fontWeight: 500 }}>
          <span>Less</span>
          {[0, 1, 2, 3, 4].map(l => <div key={l} className={`heatmap-cell heatmap-level-${l}`} style={{ width: 14, height: 14, pointerEvents: 'none' }} />)}
          <span>More</span>
        </div>
      </div>

      <div style={{ position: 'relative', overflowX: 'auto', paddingBottom: 10 }}>
        {/* Month Labels */}
        <div style={{ display: 'flex', position: 'relative', height: 20, marginBottom: 4, minWidth: 'fit-content' }}>
          {monthLabels.map(m => (
            <div key={m.index} style={{ 
              position: 'absolute', 
              left: m.index * 19, // 14px cell + 5px gap = 19px
              fontSize: '0.7rem', 
              color: darkMode ? '#78716C' : '#A8A29E',
              fontWeight: 500
            }}>
              {m.label}
            </div>
          ))}
        </div>

        {/* Heatmap Grid */}
        <div style={{ display: 'flex', gap: 5, minWidth: 'fit-content' }}>
          {weeks.map((week, wi) => (
            <div key={wi} style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              {week.map((day, di) => (
                <div key={di} className={`heatmap-cell ${day ? `heatmap-level-${getLevel(day.count)}` : ''}`}
                  style={{ width: 14, height: 14, visibility: day ? 'visible' : 'hidden' }} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
