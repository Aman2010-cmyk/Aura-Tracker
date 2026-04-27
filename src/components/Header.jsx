import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import useHabitStore from '../store/useHabitStore';

export default function Header() {
  const [showEmail, setShowEmail] = useState(false);
  const dropdownRef = useRef(null);
  const darkMode = useHabitStore((s) => s.darkMode);
  const toggleDarkMode = useHabitStore((s) => s.toggleDarkMode);
  const toggleFocusMode = useHabitStore((s) => s.toggleFocusMode);
  const openCreateModal = useHabitStore((s) => s.openCreateModal);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowEmail(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const today = new Date();
  const dateStr = today.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  const hour = today.getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const btnBase = {
    width: 40, height: 40, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
    border: 'none', cursor: 'pointer', transition: 'all 0.2s ease',
    background: darkMode ? '#292524' : '#F1EEE9',
    color: darkMode ? '#D6D3D1' : '#57534E',
  };

  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      style={{ width: '100%', padding: '32px 24px 16px' }}
      className="header-wrapper"
    >
      <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <motion.div 
              initial={{ rotate: -10, scale: 0.8 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: 'spring' }}
              style={{ width: 40, height: 40, borderRadius: '50%', background: darkMode ? '#292524' : '#F1EEE9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
              🌿
            </motion.div>
            <motion.h1 className="header-title" style={{ margin: 0, fontSize: 'clamp(1.75rem, 3vw, 2.25rem)', fontWeight: 600, fontFamily: 'var(--font-serif)', letterSpacing: '-0.02em' }}>
              Aura
            </motion.h1>
          </div>
          <motion.p
            style={{ marginTop: 4, fontSize: '0.8rem', color: darkMode ? '#78716C' : '#A8A29E', fontFamily: 'var(--font-sans)' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            {greeting} — {dateStr}
          </motion.p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <motion.button whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.92 }} onClick={toggleFocusMode}
            className="tooltip" data-tooltip="Focus Mode" style={btnBase} id="focus-mode-toggle">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="6" /><circle cx="12" cy="12" r="2" />
            </svg>
          </motion.button>

          <motion.button whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.92 }} onClick={toggleDarkMode}
            className="tooltip" data-tooltip={darkMode ? 'Light Mode' : 'Dark Mode'} style={btnBase} id="theme-toggle">
            {darkMode ? (
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="5" /><line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" />
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                <line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" />
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
              </svg>
            ) : (
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            )}
          </motion.button>
          
          {useHabitStore.getState().user && (
            <>
              {!useHabitStore.getState().isPro && (
                <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                  onClick={() => useHabitStore.getState().openCreateModal()} // This triggers the modal if they have 3 habits, wait we need direct trigger.
                  // Let's call the store directly:
                  onPointerDown={() => useHabitStore.setState({ showProModal: true })}
                  style={{
                    height: 32, padding: '0 12px', borderRadius: 16, border: 'none', cursor: 'pointer',
                    background: 'linear-gradient(135deg, #F59E0B, #D97706)', color: '#fff', fontSize: '0.75rem', fontWeight: 600,
                    boxShadow: '0 2px 8px rgba(245,158,11,0.3)', display: 'flex', alignItems: 'center', gap: 6
                  }}>
                  ✨ Upgrade
                </motion.button>
              )}
              <div ref={dropdownRef} style={{ position: 'relative' }}>
                <motion.button whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.92 }} onClick={() => setShowEmail(!showEmail)}
                  className="tooltip" data-tooltip="Profile" style={{ ...btnBase, padding: 0, overflow: 'hidden' }}>
                  <img src={useHabitStore.getState().user.photoURL || `https://ui-avatars.com/api/?name=${useHabitStore.getState().user.displayName || 'User'}&background=random`} 
                       alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} referrerPolicy="no-referrer" />
                </motion.button>
                {showEmail && (
                  <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }}
                    style={{ 
                      position: 'absolute', top: '100%', right: 0, marginTop: 8, 
                      padding: '12px', background: darkMode ? '#292524' : '#FFFFFF', 
                      border: `1px solid ${darkMode ? '#3F3A36' : '#E5E0D8'}`, 
                      borderRadius: 12, boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
                      fontSize: '0.75rem', fontWeight: 500, whiteSpace: 'nowrap', zIndex: 100,
                      color: darkMode ? '#FAFAF9' : '#1C1917',
                      display: 'flex', flexDirection: 'column', gap: 8
                    }}>
                    <div style={{ color: darkMode ? '#D6D3D1' : '#57534E' }}>{useHabitStore.getState().user.email}</div>
                    <div style={{ height: 1, background: darkMode ? '#3F3A36' : '#E5E0D8', width: '100%' }} />
                    <button onClick={() => useHabitStore.getState().logout()} style={{
                      background: 'transparent', border: 'none', color: '#F43F5E', cursor: 'pointer',
                      textAlign: 'left', padding: '4px 0', fontSize: '0.75rem', fontWeight: 500, fontFamily: 'var(--font-sans)'
                    }}>
                      Sign Out
                    </button>
                  </motion.div>
                )}
              </div>
            </>
          )}

          <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={openCreateModal}
            id="add-habit-button"
            style={{
              height: 40, padding: '0 20px', borderRadius: 20, display: 'flex', alignItems: 'center', gap: 8,
              fontSize: '0.8rem', fontWeight: 500, border: 'none', cursor: 'pointer',
              background: '#6366F1', color: '#fff', fontFamily: 'var(--font-sans)',
              boxShadow: '0 2px 12px rgba(99,102,241,0.3)', marginLeft: 8
            }}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            <span style={{ display: 'none' }} className="sm:!inline">New Habit</span>
          </motion.button>
        </div>
      </div>
    </motion.header>
  );
}
