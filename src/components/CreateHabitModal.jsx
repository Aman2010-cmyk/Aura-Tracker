import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useHabitStore, { CATEGORIES, CATEGORY_COLORS } from '../store/useHabitStore';

export default function CreateHabitModal() {
  const showCreateModal = useHabitStore((s) => s.showCreateModal);
  const editingHabit = useHabitStore((s) => s.editingHabit);
  const closeModal = useHabitStore((s) => s.closeModal);
  const addHabit = useHabitStore((s) => s.addHabit);
  const updateHabit = useHabitStore((s) => s.updateHabit);
  const darkMode = useHabitStore((s) => s.darkMode);

  const [name, setName] = useState('');
  const [category, setCategory] = useState('health');
  const [frequency, setFrequency] = useState('daily');
  const [reminderTime, setReminderTime] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (editingHabit) {
      setName(editingHabit.name);
      setCategory(editingHabit.category);
      setFrequency(editingHabit.frequency);
      setReminderTime(editingHabit.reminderTime || '');
      setNotes(editingHabit.notes || '');
    } else {
      setName(''); setCategory('health'); setFrequency('daily'); setReminderTime(''); setNotes('');
    }
  }, [editingHabit, showCreateModal]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (editingHabit) updateHabit(editingHabit.id, { name, category, frequency, reminderTime, notes });
    else addHabit({ name, category, frequency, reminderTime, notes });
    closeModal();
  };

  if (!showCreateModal) return null;

  const inputStyle = {
    width: '100%', padding: '12px 16px', borderRadius: 12, fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box',
    fontFamily: 'var(--font-sans)', color: 'inherit', transition: 'border-color 0.2s ease',
    background: darkMode ? '#0C0A09' : '#F8F6F3',
    border: `1px solid ${darkMode ? '#3F3A36' : '#E5E0D8'}`,
  };

  return (
    <AnimatePresence>
      <motion.div key="modal-backdrop"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
        style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
        <div onClick={closeModal} style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(10px)' }} />
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          style={{
            position: 'relative', width: '100%', maxWidth: 460, borderRadius: 20, padding: 32,
            background: darkMode ? '#1C1917' : '#FFFFFF', boxShadow: '0 25px 60px rgba(0,0,0,0.2)',
            maxHeight: '90vh', overflowY: 'auto',
          }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600, fontFamily: 'var(--font-serif)', margin: 0 }}>
              {editingHabit ? 'Edit Habit' : 'New Habit'}
            </h2>
            <button onClick={closeModal} id="close-modal"
              style={{
                width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: darkMode ? '#292524' : '#F1EEE9', color: darkMode ? '#78716C' : '#A8A29E',
                border: 'none', cursor: 'pointer', fontSize: 14,
              }}>✕</button>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div>
              <Label>Habit Name</Label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Morning meditation"
                autoFocus id="habit-name-input" style={inputStyle} />
            </div>

            <div>
              <Label>Category</Label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
                {CATEGORIES.map((cat) => {
                  const colors = CATEGORY_COLORS[cat.color];
                  const selected = category === cat.id;
                  return (
                    <button key={cat.id} type="button" onClick={() => setCategory(cat.id)}
                      style={{
                        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, padding: '12px 4px',
                        borderRadius: 12, cursor: 'pointer', transition: 'all 0.2s ease', fontSize: '1.1rem',
                        border: selected ? `2px solid ${colors.main}` : '2px solid transparent',
                        background: selected ? (darkMode ? colors.softDark : colors.soft) : (darkMode ? '#0C0A09' : '#F8F6F3'),
                      }}>
                      <span>{cat.icon}</span>
                      <span style={{ fontSize: '0.6rem', color: selected ? colors.main : (darkMode ? '#78716C' : '#A8A29E'), fontWeight: selected ? 600 : 400 }}>{cat.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <Label>Frequency</Label>
              <div style={{ display: 'flex', gap: 8 }}>
                {['daily', 'weekly', 'custom'].map((f) => (
                  <button key={f} type="button" onClick={() => setFrequency(f)}
                    style={{
                      flex: 1, padding: '10px 8px', borderRadius: 12, fontSize: '0.75rem', fontWeight: 500,
                      textTransform: 'capitalize', cursor: 'pointer', fontFamily: 'var(--font-sans)', transition: 'all 0.2s ease',
                      background: frequency === f ? '#6366F1' : (darkMode ? '#0C0A09' : '#F8F6F3'),
                      color: frequency === f ? '#fff' : (darkMode ? '#78716C' : '#A8A29E'),
                      border: `1px solid ${frequency === f ? '#6366F1' : (darkMode ? '#3F3A36' : '#E5E0D8')}`,
                    }}>{f}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>Reminder Time <span style={{ textTransform: 'none', opacity: 0.5 }}>(optional)</span></Label>
              <input type="time" value={reminderTime} onChange={(e) => setReminderTime(e.target.value)} id="habit-reminder-input" style={inputStyle} />
            </div>

            <div>
              <Label>Instructions / How-To <span style={{ textTransform: 'none', opacity: 0.5 }}>(optional)</span></Label>
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Add steps, rules, or tips on how to complete this habit..." rows={2}
                style={{ ...inputStyle, resize: 'none' }} />
            </div>

            <motion.button type="submit" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} id="submit-habit"
              style={{
                width: '100%', padding: 14, borderRadius: 12, fontSize: '0.85rem', fontWeight: 500, cursor: 'pointer',
                border: 'none', fontFamily: 'var(--font-sans)', background: '#6366F1', color: '#fff',
                boxShadow: '0 2px 12px rgba(99,102,241,0.3)',
              }}>
              {editingHabit ? 'Save Changes' : 'Create Habit'}
            </motion.button>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

function Label({ children }) {
  return (
    <label style={{ display: 'block', fontSize: '0.6rem', textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 8, color: '#A8A29E', fontFamily: 'var(--font-sans)' }}>
      {children}
    </label>
  );
}
