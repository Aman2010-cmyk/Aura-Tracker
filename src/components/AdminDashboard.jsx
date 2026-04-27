import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { collectionGroup, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import useHabitStore from '../store/useHabitStore';
import AmbientBackground from './AmbientBackground';

/* ── Reusable Admin Card ── */
function AdminCard({ title, value, trend, trendUp, delay = 0 }) {
  const darkMode = useHabitStore((s) => s.darkMode);
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay }}
      className="card" style={{ padding: '24px' }}>
      <div style={{ fontSize: '0.8rem', color: darkMode ? '#A8A29E' : '#78716C', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>
        {title}
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
        <div style={{ fontSize: '2rem', fontWeight: 600, fontFamily: 'var(--font-serif)', color: darkMode ? '#FAFAF9' : '#1C1917' }}>
          {value}
        </div>
        <div style={{ fontSize: '0.85rem', fontWeight: 500, color: trendUp ? '#10B981' : '#F43F5E', display: 'flex', alignItems: 'center', gap: 4 }}>
          {trendUp ? '↑' : '↓'} {trend}
        </div>
      </div>
    </motion.div>
  );
}

/* ── Activity Feed ── */
function ActivityFeed({ darkMode }) {
  const activities = [
    { id: 1, user: 'Sarah K.', action: 'Upgraded to Pro', time: '2 mins ago', icon: '✨', color: '#8B5CF6' },
    { id: 2, user: 'James R.', action: 'Created "Morning Run" habit', time: '15 mins ago', icon: '🏃', color: '#10B981' },
    { id: 3, user: 'Alex M.', action: 'Hit 30-day streak!', time: '1 hour ago', icon: '🔥', color: '#F59E0B' },
    { id: 4, user: 'Priya D.', action: 'Signed up', time: '2 hours ago', icon: '👋', color: '#6366F1' },
    { id: 5, user: 'System', action: 'Automated backup completed', time: '3 hours ago', icon: '☁️', color: '#0EA5E9' },
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.2 }}
      className="card" style={{ padding: '24px' }}>
      <h3 style={{ fontSize: '1.1rem', fontWeight: 600, fontFamily: 'var(--font-serif)', marginBottom: 20, color: darkMode ? '#FAFAF9' : '#1C1917' }}>Recent Activity</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {activities.map((act) => (
          <div key={act.id} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ width: 40, height: 40, borderRadius: '50%', background: darkMode ? `${act.color}20` : `${act.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem' }}>
              {act.icon}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '0.9rem', fontWeight: 500, color: darkMode ? '#FAFAF9' : '#1C1917' }}>
                <span style={{ fontWeight: 600 }}>{act.user}</span> {act.action}
              </div>
              <div style={{ fontSize: '0.75rem', color: darkMode ? '#78716C' : '#A8A29E', marginTop: 2 }}>{act.time}</div>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

/* ── Fake Chart ── */
function PerformanceChart({ darkMode }) {
  // SVG Area Chart Mockup
  const svgWidth = 600;
  const svgHeight = 200;
  const points = "0,180 50,150 100,160 150,120 200,130 250,90 300,100 350,60 400,80 450,40 500,50 550,20 600,30";
  const areaPoints = `${points} 600,200 0,200`;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.1 }}
      className="card" style={{ padding: '24px', gridColumn: '1 / -1' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 600, fontFamily: 'var(--font-serif)', color: darkMode ? '#FAFAF9' : '#1C1917' }}>Daily Active Users</h3>
        <select style={{ background: darkMode ? '#292524' : '#F1EEE9', color: darkMode ? '#FAFAF9' : '#1C1917', border: 'none', padding: '6px 12px', borderRadius: 8, fontSize: '0.8rem', outline: 'none', cursor: 'pointer' }}>
          <option>Last 7 Days</option>
          <option>Last 30 Days</option>
          <option>All Time</option>
        </select>
      </div>
      
      <div style={{ width: '100%', height: 200, position: 'relative' }}>
        <svg width="100%" height="100%" viewBox={`0 0 ${svgWidth} ${svgHeight}`} preserveAspectRatio="none">
          <defs>
            <linearGradient id="adminChartGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6366F1" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#6366F1" stopOpacity="0" />
            </linearGradient>
          </defs>
          
          {/* Grid Lines */}
          {[0, 1, 2, 3].map(i => (
            <line key={i} x1="0" y1={i * 50} x2="600" y2={i * 50} stroke={darkMode ? '#3F3A36' : '#E5E0D8'} strokeDasharray="4 4" />
          ))}
          
          <polygon points={areaPoints} fill="url(#adminChartGrad)" />
          <polyline points={points} fill="none" stroke="#6366F1" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </motion.div>
  );
}

/* ── System Status ── */
function SystemStatus({ darkMode }) {
  const metrics = [
    { label: 'Uptime', value: '99.99%', status: 'good' },
    { label: 'API Latency', value: '42ms', status: 'good' },
    { label: 'Error Rate', value: '0.12%', status: 'warn' },
    { label: 'Active DB Conns', value: '1,204', status: 'good' },
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.3 }}
      className="card" style={{ padding: '24px' }}>
      <h3 style={{ fontSize: '1.1rem', fontWeight: 600, fontFamily: 'var(--font-serif)', marginBottom: 20, color: darkMode ? '#FAFAF9' : '#1C1917' }}>System Health</h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {metrics.map((m, i) => (
          <div key={i} style={{ background: darkMode ? '#0C0A09' : '#F8F6F3', padding: '16px', borderRadius: 12, border: `1px solid ${darkMode ? '#3F3A36' : '#E5E0D8'}` }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <div style={{ fontSize: '0.75rem', color: darkMode ? '#78716C' : '#A8A29E', fontWeight: 600, textTransform: 'uppercase' }}>{m.label}</div>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: m.status === 'good' ? '#10B981' : '#F59E0B', boxShadow: `0 0 8px ${m.status === 'good' ? '#10B981' : '#F59E0B'}` }} />
            </div>
            <div style={{ fontSize: '1.25rem', fontWeight: 600, color: darkMode ? '#FAFAF9' : '#1C1917' }}>{m.value}</div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

/* ── Grant Subscription ── */
function GrantSubscription({ darkMode }) {
  const [target, setTarget] = useState('');
  const [duration, setDuration] = useState('30'); // days
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleGrant = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');
    
    try {
      if (!target.trim()) throw new Error('Please enter an email or phone number');
      
      const validUntil = new Date();
      validUntil.setDate(validUntil.getDate() + parseInt(duration));
      
      // We use setDoc with a standardized ID (lowercase email or raw phone)
      const targetId = target.trim().toLowerCase();
      const { setDoc, doc } = await import('firebase/firestore');
      const { db } = await import('../firebase');
      
      await setDoc(doc(db, 'admin_grants', targetId), {
        grantedAt: new Date().toISOString(),
        validUntil: validUntil.toISOString(),
        durationDays: parseInt(duration),
        target: targetId
      });
      
      setMessage(`Successfully granted subscription to ${targetId} for ${duration} days!`);
      setTarget('');
    } catch (err) {
      setError(err.message || 'Failed to grant subscription');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.4 }}
      className="card" style={{ padding: '24px' }}>
      <h3 style={{ fontSize: '1.1rem', fontWeight: 600, fontFamily: 'var(--font-serif)', marginBottom: 20, color: darkMode ? '#FAFAF9' : '#1C1917' }}>Grant Free Subscription</h3>
      <form onSubmit={handleGrant} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.8rem', color: darkMode ? '#A8A29E' : '#78716C', marginBottom: 8 }}>User Email or Phone</label>
          <input 
            type="text" 
            placeholder="user@example.com or +1234567890" 
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            style={{ width: '100%', padding: '12px 16px', borderRadius: 12, border: `1px solid ${darkMode ? '#3F3A36' : '#E5E0D8'}`, background: darkMode ? '#0C0A09' : '#FFFFFF', color: darkMode ? '#FAFAF9' : '#1C1917', outline: 'none' }}
          />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '0.8rem', color: darkMode ? '#A8A29E' : '#78716C', marginBottom: 8 }}>Duration</label>
          <select 
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            style={{ width: '100%', padding: '12px 16px', borderRadius: 12, border: `1px solid ${darkMode ? '#3F3A36' : '#E5E0D8'}`, background: darkMode ? '#0C0A09' : '#FFFFFF', color: darkMode ? '#FAFAF9' : '#1C1917', outline: 'none' }}
          >
            <option value="7">7 Days</option>
            <option value="30">1 Month (30 Days)</option>
            <option value="90">3 Months (90 Days)</option>
            <option value="180">6 Months (180 Days)</option>
            <option value="365">1 Year (365 Days)</option>
            <option value="3650">Lifetime (10 Years)</option>
          </select>
        </div>
        
        {message && <div style={{ color: '#10B981', fontSize: '0.85rem' }}>{message}</div>}
        {error && <div style={{ color: '#F43F5E', fontSize: '0.85rem' }}>{error}</div>}
        
        <button type="submit" disabled={loading} style={{ padding: '12px', borderRadius: 12, background: '#6366F1', color: '#fff', border: 'none', fontWeight: 500, cursor: 'pointer', opacity: loading ? 0.7 : 1 }}>
          {loading ? 'Processing...' : 'Grant Subscription'}
        </button>
      </form>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   ADMIN DASHBOARD
   ═══════════════════════════════════════════════════════════════ */
export default function AdminDashboard() {
  const darkMode = useHabitStore((s) => s.darkMode);
  const toggleDarkMode = useHabitStore((s) => s.toggleDarkMode);
  const navigate = useNavigate();
  
  const [stats, setStats] = useState({
    users: 0,
    habits: 0,
    completions: 0,
    loading: true
  });

  useEffect(() => {
    async function fetchPlatformStats() {
      try {
        const querySnapshot = await getDocs(collectionGroup(db, 'habits'));
        const uniqueUsers = new Set();
        let totalHabits = 0;
        let totalCompletions = 0;
        
        querySnapshot.forEach((doc) => {
          totalHabits++;
          const data = doc.data();
          totalCompletions += (data.completions?.length || 0);
          
          // The path is users/{uid}/habits/{habitId}
          if (doc.ref.parent.parent) {
            uniqueUsers.add(doc.ref.parent.parent.id);
          }
        });
        
        setStats({
          users: uniqueUsers.size,
          habits: totalHabits,
          completions: totalCompletions,
          loading: false
        });
      } catch (error) {
        console.error("Error fetching admin stats:", error);
        setStats(s => ({ ...s, loading: false }));
      }
    }
    
    fetchPlatformStats();
  }, []);

  return (
    <>
      <AmbientBackground />
      <div style={{ minHeight: '100vh', padding: '0 24px 64px' }}>
        
        {/* Navbar */}
        <header style={{ maxWidth: 1200, margin: '0 auto', padding: '24px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: '#1C1917', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
            </div>
            <div>
              <h1 style={{ fontSize: '1.2rem', fontWeight: 600, fontFamily: 'var(--font-serif)', margin: 0, color: darkMode ? '#FAFAF9' : '#1C1917' }}>Aura Admin</h1>
              <div style={{ fontSize: '0.75rem', color: darkMode ? '#78716C' : '#A8A29E' }}>Performance & Analytics</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button onClick={toggleDarkMode} style={{ width: 40, height: 40, borderRadius: '50%', background: darkMode ? '#292524' : '#F1EEE9', color: darkMode ? '#D6D3D1' : '#57534E', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {darkMode ? '☀️' : '🌙'}
            </button>
            <button onClick={() => navigate('/')} style={{ padding: '10px 20px', borderRadius: 12, background: '#6366F1', color: '#fff', border: 'none', fontWeight: 500, fontSize: '0.85rem', cursor: 'pointer', boxShadow: '0 4px 12px rgba(99,102,241,0.3)' }}>
              Exit Admin
            </button>
          </div>
        </header>

        <main style={{ maxWidth: 1200, margin: '0 auto' }}>
          {/* Stats Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 24, marginBottom: 24 }}>
            <AdminCard title="Total Users" value={stats.loading ? '...' : stats.users.toString()} trend="Live" trendUp={true} delay={0} />
            <AdminCard title="Active Habits" value={stats.loading ? '...' : stats.habits.toString()} trend="Live" trendUp={true} delay={0.05} />
            <AdminCard title="Total Completions" value={stats.loading ? '...' : stats.completions.toString()} trend="Live" trendUp={true} delay={0.1} />
            <AdminCard title="Avg Habits/User" value={stats.loading ? '...' : (stats.users > 0 ? (stats.habits / stats.users).toFixed(1) : '0')} trend="Live" trendUp={true} delay={0.15} />
          </div>

          {/* Main Content Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: 24 }}>
            <PerformanceChart darkMode={darkMode} />
            <ActivityFeed darkMode={darkMode} />
            <SystemStatus darkMode={darkMode} />
            <GrantSubscription darkMode={darkMode} />
          </div>
        </main>
      </div>
    </>
  );
}
