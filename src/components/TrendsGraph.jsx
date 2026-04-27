import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import useHabitStore from '../store/useHabitStore';

export default function TrendsGraph() {
  const habits = useHabitStore((s) => s.habits);
  const darkMode = useHabitStore((s) => s.darkMode);
  const [timeframe, setTimeframe] = useState('monthly'); // 'weekly', 'monthly', 'allTime'

  const chartData = useMemo(() => {
    return useHabitStore.getState().getChartData(timeframe);
  }, [timeframe, habits]);

  if (habits.length === 0 || chartData.length === 0) return null;

  const maxCount = Math.max(...chartData.map(d => d.count), 1);
  const totalCount = chartData.reduce((sum, d) => sum + d.count, 0);

  // SVG Configuration
  const svgWidth = 800;
  const svgHeight = 350;
  const svgPadding = { top: 40, right: 20, bottom: 40, left: 20 };
  const plotWidth = svgWidth - svgPadding.left - svgPadding.right;
  const plotHeight = svgHeight - svgPadding.top - svgPadding.bottom;

  const points = chartData.map((d, i) => {
    const x = svgPadding.left + (i / Math.max(chartData.length - 1, 1)) * plotWidth;
    const y = svgPadding.top + plotHeight - (d.count / maxCount) * plotHeight;
    return { x, y, ...d };
  });

  // Build bezier curve path
  const linePath = points.reduce((path, point, i) => {
    if (i === 0) return `M ${point.x} ${point.y}`;
    const prev = points[i - 1];
    const cpx1 = prev.x + (point.x - prev.x) * 0.4;
    const cpy1 = prev.y;
    const cpx2 = point.x - (point.x - prev.x) * 0.4;
    const cpy2 = point.y;
    return `${path} C ${cpx1} ${cpy1}, ${cpx2} ${cpy2}, ${point.x} ${point.y}`;
  }, '');

  const areaPath = `${linePath} L ${points[points.length - 1]?.x || 0} ${svgPadding.top + plotHeight} L ${points[0]?.x || 0} ${svgPadding.top + plotHeight} Z`;

  // Determine label frequency based on timeframe
  const getShowLabel = (i, total) => {
    if (timeframe === 'weekly') return true;
    if (timeframe === 'monthly') return i % Math.ceil(total / 7) === 0 || i === total - 1;
    return i % Math.ceil(total / 10) === 0 || i === total - 1; // allTime
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
      className="card" style={{ padding: '32px 32px 16px', display: 'flex', flexDirection: 'column', gap: 24, overflow: 'hidden' }}
    >
      {/* Header & Controls */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 600, fontFamily: 'var(--font-serif)', margin: 0, color: darkMode ? '#FAFAF9' : '#1C1917' }}>
            Activity Trends
          </h2>
          <p style={{ fontSize: '0.85rem', color: darkMode ? '#78716C' : '#A8A29E', marginTop: 4 }}>
            {totalCount} total completions in this period.
          </p>
        </div>

        <div style={{ display: 'flex', background: darkMode ? '#292524' : '#F1EEE9', padding: 4, borderRadius: 12 }}>
          {[
            { id: 'weekly', label: '7 Days' },
            { id: 'monthly', label: '30 Days' },
            { id: 'allTime', label: '90 Days' }
          ].map(opt => (
            <button key={opt.id} onClick={() => setTimeframe(opt.id)}
              style={{
                padding: '6px 16px', borderRadius: 8, fontSize: '0.8rem', fontWeight: 500,
                border: 'none', cursor: 'pointer', fontFamily: 'var(--font-sans)',
                background: timeframe === opt.id ? (darkMode ? '#3F3A36' : '#FFFFFF') : 'transparent',
                color: timeframe === opt.id ? (darkMode ? '#FAFAF9' : '#1C1917') : (darkMode ? '#78716C' : '#A8A29E'),
                boxShadow: timeframe === opt.id ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                transition: 'all 0.2s ease'
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Chart */}
      <div style={{ width: '100%', overflowX: 'auto', paddingBottom: 16 }}>
        <div style={{ minWidth: 600 }}>
          <svg width="100%" viewBox={`0 0 ${svgWidth} ${svgHeight}`} preserveAspectRatio="xMidYMid meet" style={{ overflow: 'visible' }}>
            {/* Grid lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
              const y = svgPadding.top + plotHeight * (1 - ratio);
              return (
                <g key={i}>
                  <line x1={svgPadding.left} y1={y} x2={svgWidth - svgPadding.right} y2={y}
                    stroke={darkMode ? '#292524' : '#E5E0D8'} strokeWidth="1" strokeDasharray="4 4" />
                  <text x={svgPadding.left - 6} y={y + 3} textAnchor="end" fontSize="10" fill={darkMode ? '#78716C' : '#A8A29E'} fontFamily="var(--font-sans)">
                    {Math.round(ratio * maxCount)}
                  </text>
                </g>
              );
            })}

            <defs>
              <linearGradient id="trendsLineGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6366F1" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#6366F1" stopOpacity="0.01" />
              </linearGradient>
            </defs>

            {/* Area */}
            <motion.path
              d={areaPath}
              fill="url(#trendsLineGradient)"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }}
            />

            {/* Line */}
            <motion.path
              d={linePath}
              fill="none" stroke="#6366F1" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"
              initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
            />

            {/* Data Points */}
            {points.map((point, i) => {
              const showLabel = getShowLabel(i, points.length);
              // Always show dot, but maybe only labels sometimes
              return (
                <g key={i}>
                  {/* Interaction invisible target area for tooltips could go here */}
                  <motion.circle cx={point.x} cy={point.y} r="4" fill="#6366F1" stroke={darkMode ? '#1C1917' : '#FFFFFF'} strokeWidth="2"
                    initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * (1.5 / points.length), type: 'spring' }} />
                  
                  {showLabel && (
                    <>
                      <motion.text x={point.x} y={point.y - 14} textAnchor="middle" fontSize="10" fontWeight="600" fontFamily="var(--font-sans)"
                        fill={darkMode ? '#FAFAF9' : '#1C1917'}
                        initial={{ opacity: 0, y: point.y - 8 }} animate={{ opacity: 1, y: point.y - 14 }} transition={{ delay: 0.2 + i * (1.5 / points.length) }}>
                        {point.count}
                      </motion.text>
                      <text x={point.x} y={svgHeight - 15} textAnchor="middle" fontSize="10" fontFamily="var(--font-sans)" fill={darkMode ? '#78716C' : '#A8A29E'}>
                        {point.label}
                      </text>
                    </>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </motion.div>
  );
}
