import { useState } from 'react';
import { motion } from 'framer-motion';
import useHabitStore from '../store/useHabitStore';

export default function LoginScreen() {
  const darkMode = useHabitStore((s) => s.darkMode);
  const login = useHabitStore((s) => s.login);
  const loginWithEmail = useHabitStore((s) => s.loginWithEmail);

  const [method, setMethod] = useState('select'); // 'select', 'email'
  const [isSignUp, setIsSignUp] = useState(false);
  
  // Email state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [loading, setLoading] = useState(false);

  const handleEmailAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await loginWithEmail(email, password, isSignUp);
    } catch (err) {
      // Error handled in store
    } finally {
      setLoading(false);
    }
  };



  const btnStyle = {
    width: '100%', padding: '14px 24px', borderRadius: 14, border: 'none', 
    background: darkMode ? '#292524' : '#F1EEE9', color: darkMode ? '#FAFAF9' : '#1C1917', 
    fontSize: '0.9rem', fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12,
    transition: 'all 0.2s ease', fontFamily: 'var(--font-sans)', marginBottom: 12
  };

  const inputStyle = {
    width: '100%', padding: '14px 16px', borderRadius: 12, border: `1px solid ${darkMode ? '#3F3A36' : '#E5E0D8'}`,
    background: darkMode ? '#0C0A09' : '#FFFFFF', color: darkMode ? '#FAFAF9' : '#1C1917',
    fontSize: '0.95rem', fontFamily: 'var(--font-sans)', marginBottom: 16, outline: 'none'
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, background: darkMode ? '#0C0A09' : '#FAFAF9' }}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        style={{ padding: 48, textAlign: 'center', maxWidth: 400, width: '100%', background: darkMode ? '#1C1917' : '#FFFFFF', borderRadius: 24, boxShadow: '0 20px 40px rgba(0,0,0,0.05)' }}>
        
        <div style={{ width: 64, height: 64, borderRadius: '50%', background: '#6366F1', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, margin: '0 auto 24px', boxShadow: '0 8px 24px rgba(99,102,241,0.3)' }}>🌿</div>
        <h1 style={{ fontSize: '2rem', fontWeight: 600, fontFamily: 'var(--font-serif)', marginBottom: 8, color: darkMode ? '#FAFAF9' : '#1C1917' }}>Aura</h1>
        <p style={{ color: darkMode ? '#78716C' : '#A8A29E', marginBottom: 32, fontFamily: 'var(--font-sans)', lineHeight: 1.5 }}>
          {method === 'select' ? 'Sign in to synchronize your habits securely.' : 'Complete your sign in below.'}
        </p>

        {method === 'select' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <button onClick={login} style={btnStyle}>
              <svg width="20" height="20" viewBox="0 0 48 48">
                <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"/>
                <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"/>
                <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"/>
                <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"/>
              </svg>
              Continue with Google
            </button>
            <button onClick={() => setMethod('email')} style={btnStyle}>
              ✉️ Continue with Email
            </button>
          </motion.div>
        )}

        {method === 'email' && (
          <motion.form initial={{ opacity: 0 }} animate={{ opacity: 1 }} onSubmit={handleEmailAuth}>
            <input type="email" placeholder="Email Address" required value={email} onChange={e => setEmail(e.target.value)} style={inputStyle} />
            <input type="password" placeholder="Password" required value={password} onChange={e => setPassword(e.target.value)} style={inputStyle} />
            <button type="submit" disabled={loading} style={{ ...btnStyle, background: '#6366F1', color: '#fff' }}>
              {loading ? 'Processing...' : (isSignUp ? 'Sign Up' : 'Sign In')}
            </button>
            <div style={{ fontSize: '0.8rem', color: '#6366F1', cursor: 'pointer', marginTop: 12 }} onClick={() => setIsSignUp(!isSignUp)}>
              {isSignUp ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
            </div>
            <div style={{ fontSize: '0.8rem', color: darkMode ? '#78716C' : '#A8A29E', cursor: 'pointer', marginTop: 16 }} onClick={() => setMethod('select')}>
              ← Back to options
            </div>
          </motion.form>
        )}
      </motion.div>
    </div>
  );
}
