import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import useHabitStore from '../store/useHabitStore';
import AmbientBackground from './AmbientBackground';
import DashboardMockup from './DashboardMockup';

/* ── Reusable fade-in wrapper ── */
function Reveal({ children, delay = 0 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  return (
    <motion.div ref={ref}
      initial={{ opacity: 0, y: 32 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  );
}

/* ── Animated counter ── */
function Counter({ value, suffix = '' }) {
  return (
    <motion.span
      initial={{ opacity: 0, scale: 0.5 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ type: 'spring', stiffness: 200, damping: 20 }}>
      {value}{suffix}
    </motion.span>
  );
}

/* ── Feature Card ── */
function FeatureCard({ icon, title, desc, color, darkMode, delay }) {
  const soft = { indigo: '#EEF2FF', emerald: '#ECFDF5', rose: '#FFF1F2', amber: '#FFFBEB', violet: '#F5F3FF', sky: '#F0F9FF' };
  const softD = { indigo: 'rgba(99,102,241,0.1)', emerald: 'rgba(16,185,129,0.1)', rose: 'rgba(244,63,94,0.1)', amber: 'rgba(245,158,11,0.1)', violet: 'rgba(139,92,246,0.1)', sky: 'rgba(14,165,233,0.1)' };
  const main = { indigo: '#6366F1', emerald: '#10B981', rose: '#F43F5E', amber: '#F59E0B', violet: '#8B5CF6', sky: '#0EA5E9' };
  return (
    <Reveal delay={delay}>
      <motion.div whileHover={{ y: -6, boxShadow: '0 20px 40px rgba(0,0,0,0.08)' }}
        className="card" style={{ padding: 32, height: '100%', cursor: 'default' }}>
        <div style={{ width: 48, height: 48, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: darkMode ? softD[color] : soft[color], fontSize: 22, marginBottom: 20 }}>
          {icon}
        </div>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 600, fontFamily: 'var(--font-serif)', marginBottom: 8 }}>{title}</h3>
        <p style={{ fontSize: '0.85rem', lineHeight: 1.7, color: darkMode ? '#A8A29E' : '#78716C' }}>{desc}</p>
      </motion.div>
    </Reveal>
  );
}

/* ── Testimonial Card ── */
function TestimonialCard({ quote, name, role, darkMode, delay }) {
  return (
    <Reveal delay={delay}>
      <div className="card" style={{ padding: 28 }}>
        <div style={{ display: 'flex', gap: 4, marginBottom: 14 }}>
          {[...Array(5)].map((_, i) => <span key={i} style={{ color: '#F59E0B', fontSize: 14 }}>★</span>)}
        </div>
        <p style={{ fontSize: '0.9rem', lineHeight: 1.75, color: darkMode ? '#D6D3D1' : '#57534E', fontStyle: 'italic', marginBottom: 18 }}>
          "{quote}"
        </p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg, #6366F1, #8B5CF6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '0.75rem', fontWeight: 600 }}>
            {name.charAt(0)}
          </div>
          <div>
            <div style={{ fontSize: '0.8rem', fontWeight: 600 }}>{name}</div>
            <div style={{ fontSize: '0.7rem', color: darkMode ? '#78716C' : '#A8A29E' }}>{role}</div>
          </div>
        </div>
      </div>
    </Reveal>
  );
}

/* ═══════════════════════════════════════════════════════════════
   LANDING PAGE
   ═══════════════════════════════════════════════════════════════ */
export default function LandingPage() {
  const darkMode = useHabitStore((s) => s.darkMode);
  const toggleDarkMode = useHabitStore((s) => s.toggleDarkMode);
  const navigate = useNavigate();

  const features = [
    { icon: '✓', title: 'Smart Habit Tracking', desc: 'Track daily, weekly, and custom habits with a single tap. Streaks and completions are calculated instantly.', color: 'indigo' },
    { icon: '🔥', title: 'Streak Engine', desc: 'Never break the chain. Visual streak counters and motivational nudges keep you accountable.', color: 'rose' },
    { icon: '📊', title: 'Beautiful Analytics', desc: 'GitHub-style heatmaps, line charts, and progress rings visualize your journey beautifully.', color: 'emerald' },
    { icon: '🗓️', title: 'Calendar View', desc: 'A full monthly calendar showing every completion at a glance. Navigate months seamlessly.', color: 'amber' },
    { icon: '🧘', title: 'Focus Mode', desc: 'Minimize distractions. A dedicated zen interface helps you log habits with intention.', color: 'violet' },
    { icon: '☁️', title: 'Cloud Sync', desc: 'Powered by Firebase. Your data syncs securely across every device in real-time.', color: 'sky' },
  ];

  const testimonials = [
    { quote: "Aura completely transformed my morning routine. The design is so calming, I actually look forward to logging my habits.", name: "Sarah K.", role: "Product Designer" },
    { quote: "I've tried every habit app out there. Aura is the only one that stuck — the streak visualization is incredibly motivating.", name: "James R.", role: "Software Engineer" },
    { quote: "The focus mode is a game-changer. It strips away everything except what matters. Beautiful, intentional design.", name: "Priya M.", role: "Wellness Coach" },
  ];

  const stats = [
    { value: '10K', label: 'Habits Tracked' },
    { value: '98', suffix: '%', label: 'User Satisfaction' },
    { value: '45', suffix: 's', label: 'Avg. Daily Use' },
    { value: '4.9', label: 'App Rating' },
  ];

  return (
    <>
      <AmbientBackground />
      <div style={{ minHeight: '100vh', position: 'relative', overflow: 'hidden' }}>

        {/* ═══ NAV ═══ */}
        <motion.nav initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          style={{ position: 'sticky', top: 0, zIndex: 50, padding: '16px 24px' }}>
          <div className="card-glass nav-inner" style={{ maxWidth: 1100, margin: '0 auto', padding: '12px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderRadius: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 32, height: 32, borderRadius: '50%', background: darkMode ? '#292524' : '#F1EEE9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>🌿</div>
              <span style={{ fontSize: '1.2rem', fontWeight: 600, fontFamily: 'var(--font-serif)', color: darkMode ? '#FAFAF9' : '#1C1917' }}>Aura</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <motion.button whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.92 }} onClick={toggleDarkMode}
                style={{ width: 36, height: 36, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', cursor: 'pointer', background: darkMode ? '#292524' : '#F1EEE9', color: darkMode ? '#D6D3D1' : '#57534E' }}>
                {darkMode ? '☀️' : '🌙'}
              </motion.button>
              <motion.button className="nav-open-app" whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={() => navigate('/app')}
                style={{ padding: '8px 22px', borderRadius: 12, border: 'none', cursor: 'pointer', background: '#6366F1', color: '#fff', fontSize: '0.8rem', fontWeight: 500, fontFamily: 'var(--font-sans)', boxShadow: '0 2px 12px rgba(99,102,241,0.3)' }}>
                Open App
              </motion.button>
            </div>
          </div>
        </motion.nav>

        {/* ═══ HERO ═══ */}
        <section className="hero-section" style={{ maxWidth: 1100, margin: '0 auto', padding: '80px 24px 60px', textAlign: 'center' }}>
          <Reveal>
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 20, delay: 0.2 }}
              style={{ width: 56, height: 56, borderRadius: 16, background: 'linear-gradient(135deg, #6366F1, #8B5CF6)', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, marginBottom: 28, boxShadow: '0 8px 32px rgba(99,102,241,0.35)' }}>
              🌿
            </motion.div>
          </Reveal>

          <Reveal delay={0.1}>
            <h1 style={{ fontSize: 'clamp(2.5rem, 6vw, 4rem)', fontWeight: 600, fontFamily: 'var(--font-serif)', letterSpacing: '-0.03em', lineHeight: 1.15, maxWidth: 700, margin: '0 auto 20px' }}>
              Build habits that{' '}
              <span style={{ background: 'linear-gradient(135deg, #6366F1, #8B5CF6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                actually stick
              </span>
            </h1>
          </Reveal>

          <Reveal delay={0.2}>
            <p style={{ fontSize: 'clamp(1rem, 2vw, 1.15rem)', color: darkMode ? '#A8A29E' : '#78716C', maxWidth: 520, margin: '0 auto 40px', lineHeight: 1.7 }}>
              A beautifully minimal habit tracker designed to help you cultivate positive routines with clarity, focus, and intention.
            </p>
          </Reveal>

          <Reveal delay={0.3}>
            <div className="hero-buttons" style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
              <motion.button whileHover={{ scale: 1.04, boxShadow: '0 8px 32px rgba(99,102,241,0.4)' }} whileTap={{ scale: 0.97 }}
                onClick={() => navigate('/app')}
                style={{ padding: '14px 36px', borderRadius: 14, border: 'none', cursor: 'pointer', background: '#6366F1', color: '#fff', fontSize: '0.95rem', fontWeight: 500, fontFamily: 'var(--font-sans)', boxShadow: '0 4px 20px rgba(99,102,241,0.3)', display: 'flex', alignItems: 'center', gap: 10 }}>
                Get Started — It's Free
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
              </motion.button>
              <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
                onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
                style={{ padding: '14px 36px', borderRadius: 14, border: `1px solid ${darkMode ? '#3F3A36' : '#E5E0D8'}`, cursor: 'pointer', background: 'transparent', color: darkMode ? '#D6D3D1' : '#57534E', fontSize: '0.95rem', fontWeight: 500, fontFamily: 'var(--font-sans)' }}>
                Learn More
              </motion.button>
            </div>
          </Reveal>

          {/* Dashboard Preview */}
          <Reveal delay={0.45}>
            <motion.div whileHover={{ y: -4 }} transition={{ type: 'spring', stiffness: 200 }}
              style={{ marginTop: 64, maxWidth: 900, margin: '64px auto 0' }}>
              <DashboardMockup darkMode={darkMode} />
            </motion.div>
          </Reveal>
        </section>

        {/* ═══ STATS BAR ═══ */}
        <section style={{ maxWidth: 900, margin: '0 auto', padding: '40px 24px' }}>
          <Reveal>
            <div className="card-glass stats-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 1, padding: 8, borderRadius: 20, textAlign: 'center' }}>
              {stats.map((s, i) => (
                <div key={i} style={{ padding: '24px 0' }}>
                  <div style={{ fontSize: 'clamp(1.5rem, 3vw, 2rem)', fontWeight: 700, fontFamily: 'var(--font-serif)', color: '#6366F1' }}>
                    <Counter value={s.value} suffix={s.suffix} />
                  </div>
                  <div style={{ fontSize: '0.75rem', color: darkMode ? '#78716C' : '#A8A29E', marginTop: 4, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.1em' }}>{s.label}</div>
                </div>
              ))}
            </div>
          </Reveal>
        </section>

        {/* ═══ FEATURES ═══ */}
        <section id="features" className="section-pad" style={{ maxWidth: 1100, margin: '0 auto', padding: '80px 24px' }}>
          <Reveal>
            <div style={{ textAlign: 'center', marginBottom: 56 }}>
              <p style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.15em', color: '#6366F1', marginBottom: 12 }}>Features</p>
              <h2 style={{ fontSize: 'clamp(1.75rem, 4vw, 2.5rem)', fontWeight: 600, fontFamily: 'var(--font-serif)', letterSpacing: '-0.02em', marginBottom: 12 }}>
                Everything you need to thrive
              </h2>
              <p style={{ color: darkMode ? '#78716C' : '#A8A29E', maxWidth: 480, margin: '0 auto', lineHeight: 1.7 }}>
                Carefully crafted tools to help you build consistency, track progress, and stay motivated.
              </p>
            </div>
          </Reveal>

          <div className="features-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
            {features.map((f, i) => (
              <FeatureCard key={f.title} {...f} darkMode={darkMode} delay={i * 0.08} />
            ))}
          </div>
        </section>

        {/* ═══ HOW IT WORKS ═══ */}
        <section className="section-pad" style={{ maxWidth: 900, margin: '0 auto', padding: '80px 24px' }}>
          <Reveal>
            <div style={{ textAlign: 'center', marginBottom: 56 }}>
              <p style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.15em', color: '#10B981', marginBottom: 12 }}>How It Works</p>
              <h2 style={{ fontSize: 'clamp(1.75rem, 4vw, 2.5rem)', fontWeight: 600, fontFamily: 'var(--font-serif)', letterSpacing: '-0.02em' }}>
                Three steps to a better you
              </h2>
            </div>
          </Reveal>

          <div className="steps-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 32 }}>
            {[
              { num: '01', title: 'Define', desc: 'Create habits with categories, frequencies, and reminders that fit your lifestyle.' },
              { num: '02', title: 'Track', desc: 'Check off completions daily. Watch your streaks grow and your heatmap light up.' },
              { num: '03', title: 'Reflect', desc: 'Review analytics, earn badges, and journal your progress to stay intentional.' },
            ].map((step, i) => (
              <Reveal key={step.num} delay={i * 0.12}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'linear-gradient(135deg, #6366F1, #4F46E5)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', fontWeight: 700, fontFamily: 'var(--font-sans)', margin: '0 auto 20px', boxShadow: '0 4px 20px rgba(99,102,241,0.3)' }}>
                    {step.num}
                  </div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 600, fontFamily: 'var(--font-serif)', marginBottom: 8 }}>{step.title}</h3>
                  <p style={{ fontSize: '0.85rem', lineHeight: 1.7, color: darkMode ? '#A8A29E' : '#78716C' }}>{step.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ═══ TESTIMONIALS ═══ */}
        <section className="section-pad" style={{ maxWidth: 1100, margin: '0 auto', padding: '80px 24px' }}>
          <Reveal>
            <div style={{ textAlign: 'center', marginBottom: 48 }}>
              <p style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.15em', color: '#F43F5E', marginBottom: 12 }}>Testimonials</p>
              <h2 style={{ fontSize: 'clamp(1.75rem, 4vw, 2.5rem)', fontWeight: 600, fontFamily: 'var(--font-serif)', letterSpacing: '-0.02em' }}>
                Loved by thousands
              </h2>
            </div>
          </Reveal>

          <div className="testimonials-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
            {testimonials.map((t, i) => (
              <TestimonialCard key={t.name} {...t} darkMode={darkMode} delay={i * 0.1} />
            ))}
          </div>
        </section>

        {/* ═══ CTA ═══ */}
        <section style={{ maxWidth: 800, margin: '0 auto', padding: '80px 24px 100px', textAlign: 'center' }}>
          <Reveal>
            <div className="cta-inner" style={{ padding: '56px 40px', borderRadius: 24, background: 'linear-gradient(135deg, #6366F1, #4F46E5)', position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', top: -60, right: -60, width: 200, height: 200, borderRadius: '50%', background: 'rgba(255,255,255,0.08)' }} />
              <div style={{ position: 'absolute', bottom: -40, left: -40, width: 160, height: 160, borderRadius: '50%', background: 'rgba(255,255,255,0.06)' }} />
              <h2 style={{ fontSize: 'clamp(1.5rem, 4vw, 2.25rem)', fontWeight: 600, fontFamily: 'var(--font-serif)', color: '#fff', marginBottom: 14, position: 'relative' }}>
                Start building better habits today
              </h2>
              <p style={{ color: 'rgba(255,255,255,0.8)', marginBottom: 32, maxWidth: 420, margin: '0 auto 32px', lineHeight: 1.7, fontSize: '0.95rem' }}>
                Join thousands of people who use Aura to build intentional, lasting routines.
              </p>
              <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
                onClick={() => navigate('/app')}
                style={{ padding: '14px 40px', borderRadius: 14, border: 'none', cursor: 'pointer', background: '#fff', color: '#4F46E5', fontSize: '0.95rem', fontWeight: 600, fontFamily: 'var(--font-sans)', boxShadow: '0 4px 20px rgba(0,0,0,0.15)', position: 'relative' }}>
                Get Started Free →
              </motion.button>
            </div>
          </Reveal>
        </section>

        {/* ═══ FOOTER ═══ */}
        <footer style={{ borderTop: `1px solid ${darkMode ? '#292524' : '#E5E0D8'}`, padding: '32px 24px' }}>
          <div style={{ maxWidth: 1100, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: '1rem', fontWeight: 600, fontFamily: 'var(--font-serif)' }}>Aura</span>
              <span style={{ fontSize: '0.75rem', color: darkMode ? '#78716C' : '#A8A29E' }}>© {new Date().getFullYear()}</span>
            </div>
            <p style={{ fontSize: '0.75rem', color: darkMode ? '#78716C' : '#A8A29E' }}>
              Crafted with intention.
            </p>
          </div>
        </footer>
      </div>
    </>
  );
}
