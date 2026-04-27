import { motion } from 'framer-motion';

export default function AmbientBackground() {
  return (
    <div className="ambient-bg" aria-hidden="true">
      <motion.div
        className="ambient-orb ambient-orb-1"
        animate={{
          x: [0, 40, -20, 30, 0],
          y: [0, -50, 30, 40, 0],
          scale: [1, 1.08, 0.92, 1.04, 1],
        }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="ambient-orb ambient-orb-2"
        animate={{
          x: [0, -40, 50, -20, 0],
          y: [0, 30, -40, 50, 0],
          scale: [1, 0.93, 1.07, 0.96, 1],
        }}
        transition={{ duration: 28, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="ambient-orb ambient-orb-3"
        animate={{
          x: [0, 50, -30, 40, 0],
          y: [0, -30, 50, -40, 0],
          scale: [1, 1.04, 0.94, 1.06, 1],
        }}
        transition={{ duration: 25, repeat: Infinity, ease: 'easeInOut' }}
      />
    </div>
  );
}
