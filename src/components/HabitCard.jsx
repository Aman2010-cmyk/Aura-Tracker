import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useHabitStore, { todayStr, calculateStreak, CATEGORIES, CATEGORY_COLORS } from '../store/useHabitStore';

function ConfettiParticles({ show }) {
  if (!show) return null;
  const colors = ['#6366F1', '#F43F5E', '#10B981', '#F59E0B', '#8B5CF6', '#0EA5E9'];
  const particles = Array.from({ length: 14 }, (_, i) => ({
    id: i,
    x: (Math.random() - 0.5) * 120,
    y: -(Math.random() * 70 + 20),
    rotate: Math.random() * 360,
    scale: Math.random() * 0.6 + 0.4,
    color: colors[Math.floor(Math.random() * colors.length)],
  }));
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden', zIndex: 20 }}>
      {particles.map((p) => (
        <motion.div key={p.id}
          style={{ position: 'absolute', width: 6, height: 6, left: '50%', top: '50%', borderRadius: '50%', backgroundColor: p.color }}
          initial={{ x: 0, y: 0, opacity: 1, scale: 0 }}
          animate={{ x: p.x, y: p.y, opacity: 0, scale: p.scale, rotate: p.rotate }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      ))}
    </div>
  );
}

const playPopSound = () => {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.4, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
    osc.start();
    osc.stop(ctx.currentTime + 0.1);
  } catch(e) {
    // Ignore audio context errors
  }
};

export default function HabitCard({ habit, index, date }) {
  const toggleCompletion = useHabitStore((s) => s.toggleCompletion);
  const openEditModal = useHabitStore((s) => s.openEditModal);
  const deleteHabit = useHabitStore((s) => s.deleteHabit);
  const addReflection = useHabitStore((s) => s.addReflection);
  const darkMode = useHabitStore((s) => s.darkMode);

  const targetDate = date || todayStr();
  const isCompleted = habit.completions.includes(targetDate);
  const streak = calculateStreak(habit.completions);
  const category = CATEGORIES.find(c => c.id === habit.category) || CATEGORIES[7];
  const colors = CATEGORY_COLORS[category.color] || CATEGORY_COLORS.pink;

  const [showConfetti, setShowConfetti] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showReflection, setShowReflection] = useState(false);
  const [reflectionText, setReflectionText] = useState(habit.reflections?.[targetDate] || '');
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowMenu(false);
      }
    };
    if (showMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showMenu]);

  const handleToggle = useCallback(() => {
    if (!isCompleted) {
      playPopSound();
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 900);
    }
    toggleCompletion(habit.id, targetDate);
  }, [isCompleted, habit.id, targetDate, toggleCompletion]);

  const handleSaveReflection = () => {
    addReflection(habit.id, targetDate, reflectionText);
    setShowReflection(false);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20, scale: 0.95 }}
      transition={{ duration: 0.4, delay: index * 0.04, ease: [0.22, 1, 0.36, 1] }}
      className="card"
      style={{ padding: '16px 20px', position: 'relative', overflow: 'visible' }}
    >
      <ConfettiParticles show={showConfetti} />

      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        {/* Completion Toggle */}
        <motion.button onClick={handleToggle} whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.85 }}
          id={`habit-toggle-${habit.id}`}
          style={{
            position: 'relative', flexShrink: 0, width: 44, height: 44, borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', cursor: 'pointer',
            background: isCompleted ? colors.main : (darkMode ? '#292524' : '#F1EEE9'),
            boxShadow: isCompleted ? `0 0 20px ${colors.main}40` : 'none',
            transition: 'all 0.3s ease',
          }}
        >
          <AnimatePresence mode="wait">
            {isCompleted ? (
              <motion.svg key="check" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"
                initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 500, damping: 25 }}>
                <polyline points="20 6 9 17 4 12" />
              </motion.svg>
            ) : (
              <motion.div key="empty" initial={{ scale: 0.8 }} animate={{ scale: 1 }}
                style={{ width: 10, height: 10, borderRadius: '50%', background: darkMode ? '#78716C' : '#A8A29E' }} />
            )}
          </AnimatePresence>
          {isCompleted && (
            <motion.div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: colors.main }}
              initial={{ scale: 1, opacity: 0.4 }} animate={{ scale: 2.5, opacity: 0 }} transition={{ duration: 0.6 }} />
          )}
        </motion.button>

        {/* Info */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: '0.875rem' }}>{category.icon}</span>
            <h3 style={{
              fontSize: '0.95rem', fontWeight: 500, fontFamily: 'var(--font-serif)',
              textDecoration: isCompleted ? 'line-through' : 'none',
              opacity: isCompleted ? 0.45 : 1, transition: 'all 0.3s ease',
              whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', margin: 0,
            }}>
              {habit.name}
            </h3>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 4 }}>
            <span style={{
              fontSize: '0.65rem', padding: '2px 10px', borderRadius: 20, fontFamily: 'var(--font-sans)', fontWeight: 500,
              background: darkMode ? colors.softDark : colors.soft,
              color: colors.main,
            }}>
              {category.name}
            </span>
            {streak > 0 && (
              <motion.span style={{ fontSize: '0.7rem', color: darkMode ? '#78716C' : '#A8A29E', display: 'flex', alignItems: 'center', gap: 3 }}
                initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}>
                🔥 {streak}d
              </motion.span>
            )}
          </div>
          
          {habit.notes && (
            <div style={{ 
              marginTop: 12, fontSize: '0.8rem', color: darkMode ? '#D6D3D1' : '#57534E', lineHeight: 1.5, 
              whiteSpace: 'pre-wrap', padding: '10px 14px', background: darkMode ? '#292524' : '#F8F6F3', 
              borderRadius: 10, borderLeft: `3px solid ${colors.main}` 
            }}>
              <span style={{ display: 'block', fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4, fontWeight: 600, color: colors.main }}>
                Instructions
              </span>
              {habit.notes}
            </div>
          )}
        </div>

        {/* Actions — visible on hover via CSS */}
        <div className="group" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
            onClick={() => setShowReflection(!showReflection)}
            style={{ ...actionBtn(darkMode), opacity: showReflection ? 1 : undefined }} className="habit-action-btn" id={`habit-reflect-${habit.id}`}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
            </svg>
          </motion.button>

          <div style={{ position: 'relative' }} ref={menuRef}>
            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
              onClick={() => setShowMenu(!showMenu)}
              style={actionBtn(darkMode)} className="habit-action-btn" id={`habit-menu-${habit.id}`}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                <circle cx="12" cy="5" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="12" cy="19" r="2" />
              </svg>
            </motion.button>
            <AnimatePresence>
              {showMenu && (
                <motion.div initial={{ opacity: 0, scale: 0.9, y: -4 }} animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: -4 }} transition={{ duration: 0.15 }}
                  style={{
                    position: 'absolute', right: 0, top: '100%', marginTop: 4, padding: '4px 0', borderRadius: 10,
                    zIndex: 30, minWidth: 130, background: darkMode ? '#292524' : '#FFFFFF',
                    boxShadow: '0 8px 32px rgba(0,0,0,0.12)', border: `1px solid ${darkMode ? '#3F3A36' : '#E5E0D8'}`,
                  }}>
                  <button onClick={() => { openEditModal(habit); setShowMenu(false); }}
                    style={menuItemStyle}>Edit</button>
                  <button onClick={() => { deleteHabit(habit.id); setShowMenu(false); }}
                    style={{ ...menuItemStyle, color: '#F43F5E' }}>Delete</button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Reflection */}
      <AnimatePresence>
        {showReflection && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }} style={{ overflow: 'hidden' }}>
            <div style={{ paddingTop: 16, marginTop: 16, borderTop: `1px solid ${darkMode ? '#3F3A36' : '#E5E0D8'}` }}>
              <textarea value={reflectionText} onChange={(e) => setReflectionText(e.target.value)}
                placeholder="How did it go? Any thoughts..."
                style={{
                  width: '100%', resize: 'none', borderRadius: 10, padding: 12, fontSize: '0.8rem', outline: 'none',
                  border: `1px solid ${darkMode ? '#3F3A36' : '#E5E0D8'}`, minHeight: 60, fontFamily: 'var(--font-sans)',
                  background: darkMode ? '#0C0A09' : '#F8F6F3', color: 'inherit', boxSizing: 'border-box',
                }}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
                <motion.button whileTap={{ scale: 0.95 }} onClick={handleSaveReflection}
                  style={{
                    padding: '6px 16px', borderRadius: 20, fontSize: '0.7rem', fontWeight: 500, border: 'none', cursor: 'pointer',
                    background: '#6366F1', color: '#fff',
                  }}>Save Note</motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

const actionBtn = (dark) => ({
  width: 30, height: 30, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
  border: 'none', cursor: 'pointer', background: dark ? '#292524' : '#F1EEE9', color: dark ? '#78716C' : '#A8A29E',
  transition: 'all 0.2s ease',
});

const menuItemStyle = {
  width: '100%', padding: '8px 16px', textAlign: 'left', fontSize: '0.8rem', border: 'none', cursor: 'pointer',
  background: 'transparent', fontFamily: 'var(--font-sans)', color: 'inherit', transition: 'background 0.15s ease',
};
