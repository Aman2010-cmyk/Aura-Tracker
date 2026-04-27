import { useMemo } from 'react';
import { motion } from 'framer-motion';
import useHabitStore from '../store/useHabitStore';

export default function LineChart() {
  const habits = useHabitStore((s) => s.habits);
  const darkMode = useHabitStore((s) => s.darkMode);

  const chartData = useMemo(() => {
    const data = useHabitStore.getState().getChartData('weekly');
    // Map label to day to maintain backward compatibility with LineChart's existing SVG map
    return data.map(d => ({ ...d, day: d.label }));
  }, [habits]);

  if (habits.length === 0 || chartData.length === 0) return null;

  const maxCount = Math.max(...chartData.map(d => d.total), 1);
  const chartWidth = 100; // percentage-based
  const chartHeight = 120;
  const padding = { top: 8, right: 8, bottom: 24, left: 8 };
  const plotWidth = chartWidth;
  const plotHeight = chartHeight - padding.top - padding.bottom;

  // Generate SVG path for the line
  const points = chartData.map((d, i) => {
    const x = (i / (chartData.length - 1)) * (plotWidth - padding.left - padding.right) + padding.left;
    const y = padding.top + plotHeight - (d.count / maxCount) * plotHeight;
    return { x: `${(x / chartWidth) * 100}%`, xNum: (x / chartWidth) * 100, y, ...d };
  });

  // SVG viewBox-based approach for cleaner rendering
  const svgWidth = 300;
  const svgHeight = 140;
  const svgPadding = { top: 16, right: 16, bottom: 28, left: 16 };
  const svgPlotW = svgWidth - svgPadding.left - svgPadding.right;
  const svgPlotH = svgHeight - svgPadding.top - svgPadding.bottom;

  const svgPoints = chartData.map((d, i) => {
    const x = svgPadding.left + (i / (chartData.length - 1)) * svgPlotW;
    const y = svgPadding.top + svgPlotH - (d.count / maxCount) * svgPlotH;
    return { x, y, ...d };
  });

  // Build smooth bezier curve path
  const linePath = svgPoints.reduce((path, point, i) => {
    if (i === 0) return `M ${point.x} ${point.y}`;
    const prev = svgPoints[i - 1];
    const cpx1 = prev.x + (point.x - prev.x) * 0.4;
    const cpy1 = prev.y;
    const cpx2 = point.x - (point.x - prev.x) * 0.4;
    const cpy2 = point.y;
    return `${path} C ${cpx1} ${cpy1}, ${cpx2} ${cpy2}, ${point.x} ${point.y}`;
  }, '');

  // Area fill path
  const areaPath = `${linePath} L ${svgPoints[svgPoints.length - 1].x} ${svgPadding.top + svgPlotH} L ${svgPoints[0].x} ${svgPadding.top + svgPlotH} Z`;

  return (
    <motion.div className="card" style={{ padding: '20px 20px 12px' }}
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <h3 style={{ fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.15em', color: darkMode ? '#78716C' : '#A8A29E', fontFamily: 'var(--font-sans)', margin: 0 }}>
          Weekly Activity
        </h3>
        <span style={{ fontSize: '0.7rem', color: '#6366F1', fontWeight: 600 }}>
          {chartData.reduce((s, d) => s + d.count, 0)} total
        </span>
      </div>

      <svg width="100%" viewBox={`0 0 ${svgWidth} ${svgHeight}`} style={{ overflow: 'visible' }}>
        {/* Grid lines */}
        {[0, 0.5, 1].map((ratio, i) => {
          const y = svgPadding.top + svgPlotH * (1 - ratio);
          return (
            <line key={i} x1={svgPadding.left} y1={y} x2={svgWidth - svgPadding.right} y2={y}
              stroke={darkMode ? '#292524' : '#F1EEE9'} strokeWidth="1" strokeDasharray="4 4" />
          );
        })}

        {/* Gradient fill */}
        <defs>
          <linearGradient id="lineGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6366F1" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#6366F1" stopOpacity="0.02" />
          </linearGradient>
          <linearGradient id="lineGradientDark" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6366F1" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#6366F1" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {/* Area */}
        <motion.path
          d={areaPath}
          fill={darkMode ? 'url(#lineGradientDark)' : 'url(#lineGradient)'}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.3 }}
        />

        {/* Line */}
        <motion.path
          d={linePath}
          fill="none"
          stroke="#6366F1"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
        />

        {/* Data Points */}
        {svgPoints.map((point, i) => (
          <g key={i}>
            {/* Outer glow */}
            <motion.circle cx={point.x} cy={point.y} r="6" fill="#6366F1" opacity="0.15"
              initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.4 + i * 0.08, type: 'spring', stiffness: 300 }} />
            {/* Dot */}
            <motion.circle cx={point.x} cy={point.y} r="3.5" fill="#6366F1" stroke={darkMode ? '#1C1917' : '#FFFFFF'} strokeWidth="2"
              initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.4 + i * 0.08, type: 'spring', stiffness: 400, damping: 20 }} />
            {/* Value label */}
            <motion.text x={point.x} y={point.y - 12} textAnchor="middle" fontSize="8" fontWeight="600" fontFamily="var(--font-sans)"
              fill={darkMode ? '#D6D3D1' : '#57534E'}
              initial={{ opacity: 0, y: point.y - 6 }} animate={{ opacity: 1, y: point.y - 12 }} transition={{ delay: 0.5 + i * 0.08 }}>
              {point.count}
            </motion.text>
            {/* Day label */}
            <text x={point.x} y={svgHeight - 6} textAnchor="middle" fontSize="8" fontFamily="var(--font-sans)"
              fill={darkMode ? '#78716C' : '#A8A29E'}>
              {point.day}
            </text>
          </g>
        ))}
      </svg>
    </motion.div>
  );
}
