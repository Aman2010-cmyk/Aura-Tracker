import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useHabitStore from '../store/useHabitStore';

export default function SubscriptionModal({ isOpen, onClose }) {
  const darkMode = useHabitStore((s) => s.darkMode);
  const trialStatus = useHabitStore((s) => s.trialStatus);
  const [isIndian, setIsIndian] = useState(true);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    // Zero-dependency way to guess if user is in India based on Timezone
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    setIsIndian(tz === 'Asia/Kolkata');
  }, []);

  if (!isOpen) return null;

  const price = isIndian ? '₹50' : '$1.99';
  const currency = isIndian ? 'INR' : 'USD';

  const handleSubscribe = () => {
    setProcessing(true);
    // Mocking a payment gateway redirect (like Stripe or Razorpay)
    setTimeout(() => {
      setProcessing(false);
      useHabitStore.getState().upgradeToPro();
    }, 1500);
  };

  return (
    <AnimatePresence>
      <div style={{
        position: 'fixed', inset: 0, zIndex: 999,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 24, backgroundColor: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(8px)'
      }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="card"
          style={{
            width: '100%', maxWidth: 440, padding: 32, borderRadius: 24,
            background: darkMode ? '#1C1917' : '#FFFFFF',
            border: `1px solid ${darkMode ? '#3F3A36' : '#E5E0D8'}`,
            boxShadow: '0 24px 80px rgba(0,0,0,0.2)'
          }}
        >
          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <div style={{ 
              width: 56, height: 56, borderRadius: 16, margin: '0 auto 16px',
              background: 'linear-gradient(135deg, #6366F1, #8B5CF6)', 
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24
            }}>
              ✨
            </div>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 600, fontFamily: 'var(--font-serif)', color: darkMode ? '#FAFAF9' : '#1C1917', marginBottom: 8 }}>
              Unlock Aura Pro
            </h2>
            <p style={{ fontSize: '0.9rem', color: darkMode ? '#A8A29E' : '#78716C' }}>
              Take your habits to the next level with premium features.
            </p>
          </div>

          {/* Pricing Box */}
          <div style={{ 
            padding: 24, borderRadius: 16, textAlign: 'center', marginBottom: 24,
            background: darkMode ? 'rgba(99,102,241,0.1)' : '#EEF2FF',
            border: `1px solid ${darkMode ? 'rgba(99,102,241,0.2)' : '#C7D2FE'}`
          }}>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 4 }}>
              <span style={{ fontSize: '2.5rem', fontWeight: 700, color: '#6366F1', fontFamily: 'var(--font-sans)', lineHeight: 1 }}>{price}</span>
              <span style={{ fontSize: '0.9rem', color: darkMode ? '#A8A29E' : '#78716C', fontWeight: 500 }}>/ month</span>
            </div>
            <div style={{ fontSize: '0.75rem', color: '#6366F1', marginTop: 8, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Cancel anytime
            </div>
          </div>

          {/* Features */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 32 }}>
            {[
              'Unlimited habits (Free is limited to 3)',
              'Advanced data exports & analytics',
              'Exclusive dark mode themes',
              'Priority customer support'
            ].map((feat, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 20, height: 20, borderRadius: '50%', background: '#10B981', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                </div>
                <span style={{ fontSize: '0.9rem', color: darkMode ? '#D6D3D1' : '#57534E', fontWeight: 500 }}>{feat}</span>
              </div>
            ))}
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <motion.button 
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              onClick={handleSubscribe} disabled={processing}
              style={{ 
                width: '100%', padding: '14px', borderRadius: 14, border: 'none', cursor: 'pointer',
                background: 'linear-gradient(135deg, #6366F1, #4F46E5)', color: '#fff', 
                fontSize: '1rem', fontWeight: 600, fontFamily: 'var(--font-sans)',
                boxShadow: '0 4px 12px rgba(99,102,241,0.3)', opacity: processing ? 0.7 : 1
              }}
            >
              {processing ? 'Processing...' : 'Subscribe Now'}
            </motion.button>
            
            {trialStatus === 'inactive' && (
              <motion.button 
                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                onClick={() => useHabitStore.getState().startTrial()}
                style={{ 
                  width: '100%', padding: '12px', borderRadius: 14, border: `1px solid ${darkMode ? '#3F3A36' : '#E5E0D8'}`, 
                  cursor: 'pointer', background: darkMode ? '#292524' : '#F8F6F3', color: darkMode ? '#D6D3D1' : '#57534E', 
                  fontSize: '0.95rem', fontWeight: 600, fontFamily: 'var(--font-sans)'
                }}
              >
                Start 7-Day Free Trial
              </motion.button>
            )}

            <button 
              onClick={onClose}
              style={{ 
                width: '100%', padding: '10px', borderRadius: 14, border: 'none', cursor: 'pointer',
                background: 'transparent', color: darkMode ? '#A8A29E' : '#78716C', 
                fontSize: '0.9rem', fontWeight: 500, fontFamily: 'var(--font-sans)'
              }}
            >
              Maybe later
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
