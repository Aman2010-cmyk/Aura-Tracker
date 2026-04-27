import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { auth, db, googleProvider } from '../firebase';
import { signInWithPopup, signOut, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, RecaptchaVerifier, signInWithPhoneNumber } from 'firebase/auth';
import { collection, doc, setDoc, updateDoc, deleteDoc, onSnapshot, query, orderBy } from 'firebase/firestore';

/* ───────────────────────────────────────────────────────────────
   UTILITY FUNCTIONS
   ─────────────────────────────────────────────────────────────── */

const generateId = () => crypto.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2);
const todayStr = () => new Date().toISOString().split('T')[0];

const getWeekStart = (date = new Date()) => {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d.toISOString().split('T')[0];
};

const getDaysInRange = (start, end) => {
  const days = [];
  const current = new Date(start);
  const endDate = new Date(end);
  while (current <= endDate) {
    days.push(current.toISOString().split('T')[0]);
    current.setDate(current.getDate() + 1);
  }
  return days;
};

const calculateStreak = (completions) => {
  if (!completions || completions.length === 0) return 0;
  const sorted = [...completions].sort((a, b) => new Date(b) - new Date(a));
  const today = todayStr();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];
  if (sorted[0] !== today && sorted[0] !== yesterdayStr) return 0;
  let streak = 1;
  for (let i = 0; i < sorted.length - 1; i++) {
    const curr = new Date(sorted[i]);
    const prev = new Date(sorted[i + 1]);
    const diff = (curr - prev) / (1000 * 60 * 60 * 24);
    if (diff === 1) streak++;
    else break;
  }
  return streak;
};

const calculateLongestStreak = (completions) => {
  if (!completions || completions.length === 0) return 0;
  const sorted = [...completions].sort((a, b) => new Date(a) - new Date(b));
  let longest = 1, current = 1;
  for (let i = 1; i < sorted.length; i++) {
    const diff = (new Date(sorted[i]) - new Date(sorted[i - 1])) / (1000 * 60 * 60 * 24);
    if (diff === 1) { current++; longest = Math.max(longest, current); }
    else current = 1;
  }
  return longest;
};

/* ───────────────────────────────────────────────────────────────
   BADGES & CATEGORIES
   ─────────────────────────────────────────────────────────────── */

const BADGE_DEFINITIONS = [
  { id: 'first_step', name: 'First Step', description: 'Complete your first habit', icon: '🌱', check: (h) => h.completions.length >= 1 },
  { id: 'week_warrior', name: 'Week Warrior', description: '7-day streak', icon: '🔥', check: (h) => calculateStreak(h.completions) >= 7 },
  { id: 'fortnight', name: 'Fortnight Force', description: '14-day streak', icon: '⚡', check: (h) => calculateStreak(h.completions) >= 14 },
  { id: 'month_master', name: 'Month Master', description: '30-day streak', icon: '🏔️', check: (h) => calculateStreak(h.completions) >= 30 },
  { id: 'century', name: 'Century Club', description: '100 completions', icon: '💎', check: (h) => h.completions.length >= 100 },
];

const CATEGORIES = [
  { id: 'health', name: 'Health', color: 'emerald', icon: '💚' },
  { id: 'study', name: 'Study', color: 'sky', icon: '📘' },
  { id: 'productivity', name: 'Productivity', color: 'amber', icon: '⚡' },
  { id: 'mindfulness', name: 'Mindfulness', color: 'violet', icon: '🧘' },
  { id: 'fitness', name: 'Fitness', color: 'rose', icon: '💪' },
  { id: 'creative', name: 'Creative', color: 'orange', icon: '🎨' },
  { id: 'social', name: 'Social', color: 'teal', icon: '👥' },
  { id: 'other', name: 'Other', color: 'pink', icon: '📌' },
];

const CATEGORY_COLORS = {
  emerald: { main: '#10B981', light: '#6EE7B7', soft: '#ECFDF5', softDark: 'rgba(16,185,129,0.12)' },
  sky:     { main: '#0EA5E9', light: '#7DD3FC', soft: '#F0F9FF', softDark: 'rgba(14,165,233,0.12)' },
  amber:   { main: '#F59E0B', light: '#FCD34D', soft: '#FFFBEB', softDark: 'rgba(245,158,11,0.12)' },
  violet:  { main: '#8B5CF6', light: '#C4B5FD', soft: '#F5F3FF', softDark: 'rgba(139,92,246,0.12)' },
  rose:    { main: '#F43F5E', light: '#FDA4AF', soft: '#FFF1F2', softDark: 'rgba(244,63,94,0.12)' },
  orange:  { main: '#F97316', light: '#FDBA74', soft: '#FFF7ED', softDark: 'rgba(249,115,22,0.12)' },
  teal:    { main: '#14B8A6', light: '#5EEAD4', soft: '#F0FDFA', softDark: 'rgba(20,184,166,0.12)' },
  pink:    { main: '#EC4899', light: '#F9A8D4', soft: '#FDF2F8', softDark: 'rgba(236,72,153,0.12)' },
};

/* ───────────────────────────────────────────────────────────────
   STORE
   ─────────────────────────────────────────────────────────────── */

const useHabitStore = create(
  persist(
    (set, get) => ({
      // Auth State
      user: null,
      authLoading: true,

      // App State
      habits: [],
      darkMode: false,
      focusMode: false,
      view: 'daily',
      selectedDate: todayStr(),
      showCreateModal: false,
      editingHabit: null,
      notifications: [],
      isPro: false,
      showProModal: false,
      trialStatus: 'inactive', // 'inactive', 'active', 'expired'
      trialStartDate: null,

      // UI Actions
      toggleDarkMode: () => set((state) => {
        const next = !state.darkMode;
        document.body.classList.toggle('dark', next);
        return { darkMode: next };
      }),
      initTheme: () => {
        const { darkMode } = get();
        document.body.classList.toggle('dark', darkMode);
        get().checkTrialStatus(); // Auto check trial on load
      },
      toggleFocusMode: () => set((s) => ({ focusMode: !s.focusMode })),
      setView: (view) => set({ view }),
      setSelectedDate: (date) => set({ selectedDate: date }),
      openCreateModal: () => {
        const { habits, isPro } = get();
        if (!isPro && habits.length >= 3) {
          set({ showProModal: true });
          return;
        }
        set({ showCreateModal: true, editingHabit: null });
      },
      openEditModal: (habit) => set({ showCreateModal: true, editingHabit: habit }),
      closeModal: () => set({ showCreateModal: false, editingHabit: null }),
      closeProModal: () => set({ showProModal: false }),
      upgradeToPro: () => {
        set({ isPro: true, showProModal: false, trialStatus: 'active' }); // Subscribing overrides trial
        get().addNotification('Upgraded to Aura Pro! ✨', 'success');
      },
      startTrial: () => {
        set({ trialStatus: 'active', trialStartDate: todayStr(), isPro: true, showProModal: false });
        get().addNotification('7-Day Free Trial Activated! ✨', 'success');
      },
      checkTrialStatus: () => {
        const { trialStatus, trialStartDate } = get();
        if (trialStatus === 'active' && trialStartDate) {
          const start = new Date(trialStartDate);
          const today = new Date();
          const diffDays = (today - start) / (1000 * 60 * 60 * 24);
          if (diffDays >= 7) {
            set({ trialStatus: 'expired', isPro: false, showProModal: true });
            get().addNotification('Your free trial has expired.', 'warn');
          }
        }
      },

      addNotification: (message, type = 'success') => {
        const id = generateId();
        set((s) => ({ notifications: [...s.notifications, { id, message, type }] }));
        setTimeout(() => {
          set((s) => ({ notifications: s.notifications.filter(n => n.id !== id) }));
        }, 3000);
      },

      // Auth Actions
      login: async () => {
        try {
          await signInWithPopup(auth, googleProvider);
        } catch (error) {
          console.error(error);
          get().addNotification('Login failed', 'error');
        }
      },
      loginWithEmail: async (email, password, isSignUp = false) => {
        try {
          if (isSignUp) {
            await createUserWithEmailAndPassword(auth, email, password);
          } else {
            await signInWithEmailAndPassword(auth, email, password);
          }
        } catch (error) {
          console.error(error);
          if (!isSignUp && (error.code === 'auth/invalid-credential' || error.code === 'auth/user-not-found')) {
            get().addNotification("It looks like you don't have an account yet! Please switch to 'Sign Up' to create one.", 'warn');
          } else if (error.code === 'auth/email-already-in-use') {
            get().addNotification("An account already exists with this email. Please try signing in.", 'warn');
          } else {
            get().addNotification(error.message || 'Authentication failed', 'error');
          }
          throw error;
        }
      },
      setupRecaptcha: (containerId) => {
        if (!window.recaptchaVerifier) {
          window.recaptchaVerifier = new RecaptchaVerifier(auth, containerId, { size: 'invisible' });
        }
      },
      loginWithPhone: async (phone) => {
        try {
          window.confirmationResult = await signInWithPhoneNumber(auth, phone, window.recaptchaVerifier);
          get().addNotification('OTP sent to your phone', 'success');
        } catch (error) {
          console.error(error);
          get().addNotification(error.message || 'Failed to send OTP', 'error');
          throw error;
        }
      },
      verifyOtp: async (otp) => {
        try {
          await window.confirmationResult.confirm(otp);
        } catch (error) {
          console.error(error);
          get().addNotification('Invalid OTP', 'error');
          throw error;
        }
      },
      logout: async () => {
        try {
          await signOut(auth);
          set({ habits: [] });
        } catch (error) {
          console.error(error);
        }
      },
      initAuth: () => {
        let unsubscribeSnapshot = null;
        onAuthStateChanged(auth, async (user) => {
          if (user) {
            set({ user, authLoading: false });
            
            // Check for Admin Granted Subscription
            if (user.email) {
              try {
                const { getDoc, doc } = await import('firebase/firestore');
                const grantDoc = await getDoc(doc(db, 'admin_grants', user.email.toLowerCase()));
                if (grantDoc.exists()) {
                  const data = grantDoc.data();
                  if (new Date(data.validUntil) > new Date()) {
                    set({ isPro: true, showProModal: false });
                  }
                }
              } catch (e) {
                console.error("Failed to check admin grants:", e);
              }
            }

            // Sync habits from Firestore in realtime
            const q = query(collection(db, `users/${user.uid}/habits`), orderBy('createdAt', 'asc'));
            unsubscribeSnapshot = onSnapshot(q, (snapshot) => {
              const habits = [];
              snapshot.forEach(doc => {
                habits.push({ id: doc.id, ...doc.data() });
              });
              set({ habits });
            }, (error) => {
              console.error('Firestore error:', error);
            });
          } else {
            set({ user: null, habits: [], isPro: false, authLoading: false });
            if (unsubscribeSnapshot) unsubscribeSnapshot();
          }
        });
      },

      // Firestore Actions
      addHabit: async (data) => {
        const { user } = get();
        if (!user) return;
        
        const id = generateId();
        const habit = {
          name: data.name,
          category: data.category || 'other',
          frequency: data.frequency || 'daily',
          reminderTime: data.reminderTime || null,
          notes: data.notes || '',
          completions: [],
          reflections: {},
          createdAt: new Date().toISOString(),
          orderIndex: get().habits.length,
        };
        
        try {
          await setDoc(doc(db, `users/${user.uid}/habits/${id}`), habit);
          get().addNotification(`"${habit.name}" added`);
        } catch (error) {
          console.error('Failed to save to Firebase', error);
          get().addNotification('Failed to save', 'error');
        }
      },

      updateHabit: async (id, updates) => {
        const { user } = get();
        if (!user) return;
        try {
          await updateDoc(doc(db, `users/${user.uid}/habits/${id}`), updates);
          get().addNotification('Habit updated');
        } catch (error) {
          console.error('Failed to update habit', error);
        }
      },

      deleteHabit: async (id) => {
        const { user, habits } = get();
        if (!user) return;
        const habit = habits.find(h => h.id === id);
        try {
          await deleteDoc(doc(db, `users/${user.uid}/habits/${id}`));
          if (habit) get().addNotification(`"${habit.name}" removed`);
        } catch (error) {
          console.error('Failed to delete habit', error);
        }
      },

      toggleCompletion: async (habitId, date = todayStr()) => {
        const { user, habits } = get();
        if (!user) return;
        const habit = habits.find(h => h.id === habitId);
        if (!habit) return;
        
        const has = habit.completions.includes(date);
        const newCompletions = has ? habit.completions.filter(d => d !== date) : [...habit.completions, date];

        try {
          await updateDoc(doc(db, `users/${user.uid}/habits/${habitId}`), { completions: newCompletions });
        } catch (error) {
          console.error('Failed to sync completion', error);
        }
      },

      addReflection: async (habitId, date, text) => {
        const { user, habits } = get();
        if (!user) return;
        const habit = habits.find(h => h.id === habitId);
        if (!habit) return;

        const newReflections = { ...habit.reflections, [date]: text };
        try {
          await updateDoc(doc(db, `users/${user.uid}/habits/${habitId}`), { reflections: newReflections });
        } catch (error) {
          console.error('Failed to save reflection', error);
        }
      },

      // Computed Data
      getStreak: (habitId) => {
        const h = get().habits.find(h => h.id === habitId);
        return h ? calculateStreak(h.completions) : 0;
      },

      getLongestStreak: (habitId) => {
        const h = get().habits.find(h => h.id === habitId);
        return h ? calculateLongestStreak(h.completions) : 0;
      },

      getWeeklyConsistency: () => {
        const { habits } = get();
        if (habits.length === 0) return 0;
        const weekStart = getWeekStart();
        const days = getDaysInRange(weekStart, todayStr());
        let total = 0, completed = 0;
        habits.forEach(h => { days.forEach(d => { total++; if (h.completions.includes(d)) completed++; }); });
        return total > 0 ? Math.round((completed / total) * 100) : 0;
      },

      getCompletionRate: (habitId, days = 30) => {
        const h = get().habits.find(h => h.id === habitId);
        if (!h) return 0;
        const end = new Date(), start = new Date();
        start.setDate(start.getDate() - days);
        const range = getDaysInRange(start.toISOString().split('T')[0], end.toISOString().split('T')[0]);
        return Math.round((range.filter(d => h.completions.includes(d)).length / range.length) * 100);
      },

      getHeatmapData: (habitId, months = 4) => {
        const habit = habitId ? get().habits.find(h => h.id === habitId) : null;
        const end = new Date(), start = new Date();
        start.setMonth(start.getMonth() - months);
        return getDaysInRange(start.toISOString().split('T')[0], end.toISOString().split('T')[0]).map(date => {
          let count = 0;
          if (habitId && habit) count = habit.completions.includes(date) ? 1 : 0;
          else count = get().habits.filter(h => h.completions.includes(date)).length;
          return { date, count };
        });
      },

      getChartData: (timeframe = 'weekly') => {
        const { habits } = get();
        if (habits.length === 0) return [];
        const data = [];
        let days = 7;
        if (timeframe === 'monthly') days = 30;
        if (timeframe === 'allTime') days = 90; // Last 90 days for All Time

        for (let i = days - 1; i >= 0; i--) {
          const d = new Date();
          d.setDate(d.getDate() - i);
          const dateStr = d.toISOString().split('T')[0];
          
          let label = d.toLocaleDateString('en-US', { weekday: 'short' });
          if (timeframe !== 'weekly') {
             // For longer timeframes, use date like 'Apr 12'
             label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
          }

          const count = habits.filter(h => h.completions.includes(dateStr)).length;
          data.push({ date: dateStr, label, count, total: habits.length });
        }
        return data;
      },

      getSmartInsights: () => {
        const { habits } = get();
        const insights = [];
        if (habits.length === 0) {
          insights.push({ type: 'tip', message: 'Start by adding your first habit. Keep it simple!' });
          return insights;
        }
        let bestHabit = null, bestRate = 0;
        habits.forEach(h => {
          const rate = get().getCompletionRate(h.id, 14);
          if (rate > bestRate) { bestRate = rate; bestHabit = h; }
        });
        if (bestHabit && bestRate > 0) {
          insights.push({ type: 'success', message: `"${bestHabit.name}" is your most consistent habit at ${bestRate}% over 2 weeks.` });
        }
        habits.forEach(h => {
          const streak = calculateStreak(h.completions);
          if (streak >= 5 && streak < 7) insights.push({ type: 'motivation', message: `${streak}-day streak on "${h.name}"! ${7 - streak} more for a full week.` });
          if (streak >= 25 && streak < 30) insights.push({ type: 'motivation', message: `${streak}-day streak on "${h.name}". Push for 30!` });
        });
        const weeklyScore = get().getWeeklyConsistency();
        if (weeklyScore >= 80) insights.push({ type: 'success', message: `Outstanding week! ${weeklyScore}% consistency.` });
        else if (weeklyScore >= 50) insights.push({ type: 'tip', message: `Good progress: ${weeklyScore}% this week. Keep going!` });
        else if (weeklyScore > 0) insights.push({ type: 'tip', message: `${weeklyScore}% weekly. Try focusing on fewer habits to build momentum.` });
        return insights.slice(0, 4);
      },

      getEarnedBadges: () => {
        const { habits } = get();
        const earned = new Map();
        habits.forEach(h => {
          BADGE_DEFINITIONS.forEach(badge => {
            if (badge.check(h) && !earned.has(`${badge.id}-${h.id}`)) {
              earned.set(`${badge.id}-${h.id}`, { ...badge, habitId: h.id, habitName: h.name });
            }
          });
        });
        return [...earned.values()];
      },

      categories: CATEGORIES,
      categoryColors: CATEGORY_COLORS,
      badgeDefinitions: BADGE_DEFINITIONS,
    }),
    {
      name: 'aura-ui-preferences', // Persist ONLY UI preferences (and mock pro state)
      partialize: (state) => ({ 
        darkMode: state.darkMode, 
        view: state.view, 
        isPro: state.isPro,
        trialStatus: state.trialStatus,
        trialStartDate: state.trialStartDate
      }),
    }
  )
);

export default useHabitStore;
export { CATEGORIES, CATEGORY_COLORS, BADGE_DEFINITIONS, todayStr, getWeekStart, getDaysInRange, calculateStreak, calculateLongestStreak };
