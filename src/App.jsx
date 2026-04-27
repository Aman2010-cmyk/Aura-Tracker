import { useEffect } from 'react';
import { motion } from 'framer-motion';
import useHabitStore from './store/useHabitStore';
import AmbientBackground from './components/AmbientBackground';
import Header from './components/Header';
import ViewSwitcher from './components/ViewSwitcher';
import ProgressRing from './components/ProgressRing';
import LineChart from './components/LineChart';
import HabitList from './components/HabitList';
import Heatmap from './components/Heatmap';
import Analytics from './components/Analytics';
import CreateHabitModal from './components/CreateHabitModal';
import SubscriptionModal from './components/SubscriptionModal';
import FocusMode from './components/FocusMode';
import Notifications from './components/Notifications';
import FullCalendar from './components/FullCalendar';
import TrendsGraph from './components/TrendsGraph';
import LoginScreen from './components/LoginScreen';

export default function App() {
  const initTheme = useHabitStore((s) => s.initTheme);
  const initAuth = useHabitStore((s) => s.initAuth);
  
  const user = useHabitStore((s) => s.user);
  const authLoading = useHabitStore((s) => s.authLoading);
  const login = useHabitStore((s) => s.login);
  
  const habits = useHabitStore((s) => s.habits);
  const darkMode = useHabitStore((s) => s.darkMode);
  const openCreateModal = useHabitStore((s) => s.openCreateModal);
  const view = useHabitStore((s) => s.view);
  const showProModal = useHabitStore((s) => s.showProModal);
  const closeProModal = useHabitStore((s) => s.closeProModal);

  // Initialize theme and Firebase Auth on mount
  useEffect(() => { 
    initTheme(); 
    initAuth();
  }, [initTheme, initAuth]);

  /* Keyboard Shortcuts */
  useEffect(() => {
    if (!user) return;
    const handleKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'n' && !e.ctrlKey && !e.metaKey) { e.preventDefault(); openCreateModal(); }
      if (e.key === 'd' && !e.ctrlKey && !e.metaKey) { e.preventDefault(); useHabitStore.getState().toggleDarkMode(); }
      if (e.key === 'f' && !e.ctrlKey && !e.metaKey) { e.preventDefault(); useHabitStore.getState().toggleFocusMode(); }
      if (['1', '2', '3', '4'].includes(e.key)) useHabitStore.getState().setView(['daily', 'weekly', 'monthly', 'calendar'][+e.key - 1]);
      if (e.key === 'Escape') { useHabitStore.getState().closeModal(); if (useHabitStore.getState().focusMode) useHabitStore.getState().toggleFocusMode(); }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [openCreateModal, user]);

  if (authLoading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: darkMode ? '#0C0A09' : '#FAFAF9' }}>
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          style={{ width: 40, height: 40, border: '3px solid #E5E0D8', borderTopColor: '#6366F1', borderRadius: '50%' }} />
      </div>
    );
  }

  if (!user) {
    return <LoginScreen />;
  }

  return (
    <>
      <AmbientBackground />
      <div style={{ minHeight: '100vh', position: 'relative' }}>
        <Header />
        <main style={{ maxWidth: 1100, margin: '0 auto', padding: '0 16px 64px' }}>
          {/* Controls */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 20, marginBottom: 28 }}>
            <ViewSwitcher />
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: '0.6rem', color: darkMode ? '#78716C' : '#A8A29E', fontFamily: 'var(--font-sans)' }}
              className="hidden md:!flex">
              {[{ key: 'N', label: 'New' }, { key: 'F', label: 'Focus' }, { key: 'D', label: 'Theme' }].map(({ key, label }) => (
                <span key={key} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <kbd style={{ padding: '2px 6px', borderRadius: 4, fontSize: '0.55rem', fontFamily: 'monospace', background: darkMode ? '#292524' : '#F1EEE9', border: `1px solid ${darkMode ? '#3F3A36' : '#E5E0D8'}` }}>{key}</kbd>
                  {label}
                </span>
              ))}
            </div>
          </div>

          {/* Grid */}
          <div className={`dashboard-grid ${(view !== 'calendar' && view !== 'graph') ? 'lg:!grid-cols-[1fr_280px]' : ''}`} style={{ display: 'grid', gridTemplateColumns: (habits.length > 0 && view !== 'calendar' && view !== 'graph') ? '1fr 280px' : '1fr', gap: 28, alignItems: 'start' }}>
            
            {view === 'calendar' ? (
              <FullCalendar />
            ) : view === 'graph' ? (
              <TrendsGraph />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20, gridColumn: habits.length > 0 ? undefined : '1 / -1' }}>
                <HabitList />
                {habits.length > 0 && <Heatmap />}
              </div>
            )}

            {habits.length > 0 && view !== 'calendar' && view !== 'graph' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <ProgressRing />
                <LineChart />
                <Analytics />
              </div>
            )}
          </div>
        </main>
      </div>
      <CreateHabitModal />
      <SubscriptionModal isOpen={showProModal} onClose={closeProModal} />
      <FocusMode />
      <Notifications />
    </>
  );
}
