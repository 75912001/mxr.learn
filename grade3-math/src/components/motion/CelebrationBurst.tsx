import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface CelebrationBurstProps {
  triggerKey: string | number | null;
  label?: string;
}

const PARTICLES = [
  { x: -72, y: -56, color: '#F59E0B', rot: -35, shape: '★' },
  { x: 68, y: -64, color: '#10B981', rot: 45, shape: '●' },
  { x: -92, y: -12, color: '#0EA5E9', rot: -60, shape: '▲' },
  { x: 96, y: -16, color: '#F43F5E', rot: 30, shape: '★' },
  { x: -46, y: -84, color: '#8B5CF6', rot: 25, shape: '●' },
  { x: 44, y: -88, color: '#F59E0B', rot: -40, shape: '★' },
  { x: 0, y: -96, color: '#10B981', rot: 15, shape: '✨' },
  { x: -64, y: 24, color: '#0EA5E9', rot: 55, shape: '●' },
  { x: 64, y: 28, color: '#F59E0B', rot: -25, shape: '▲' },
];

export const CelebrationBurst: React.FC<CelebrationBurstProps> = ({ triggerKey, label }) => {
  return (
    <AnimatePresence>
      {triggerKey !== null && (
        <div
          key={triggerKey}
          className="pointer-events-none fixed inset-x-0 top-24 z-50 flex flex-col items-center justify-center"
        >
          <div className="relative flex items-center justify-center">
            {PARTICLES.map((p, idx) => (
              <motion.span
                key={idx}
                initial={{ opacity: 0, scale: 0.2, x: 0, y: 0, rotate: 0 }}
                animate={{
                  opacity: [0, 1, 1, 0],
                  scale: [0.4, 1.35, 1.05, 0.5],
                  x: p.x,
                  y: p.y,
                  rotate: p.rot,
                }}
                transition={{ duration: 0.95, ease: 'easeOut' }}
                style={{ color: p.color }}
                className="absolute text-xl font-black drop-shadow-sm"
              >
                {p.shape}
              </motion.span>
            ))}

            {label && (
              <motion.div
                initial={{ opacity: 0, scale: 0.7, y: 12 }}
                animate={{ opacity: [0, 1, 1, 0], scale: [0.85, 1.05, 1, 0.96], y: [12, 0, -4, -14] }}
                transition={{ duration: 1.5, times: [0, 0.16, 0.78, 1] }}
                className="px-5 py-2 rounded-full bg-emerald-600 text-white font-black text-sm shadow-lg border-2 border-white"
              >
                🎉 {label}
              </motion.div>
            )}
          </div>
        </div>
      )}
    </AnimatePresence>
  );
};

/** Wrapper for smooth spring entry on cards and lesson steps */
export const MotionStepCard: React.FC<{
  stepKey: string | number;
  children: React.ReactNode;
  className?: string;
}> = ({ stepKey, children, className }) => (
  <motion.div
    key={stepKey}
    initial={{ opacity: 0, y: 14, scale: 0.985 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    transition={{ type: 'spring', stiffness: 320, damping: 28 }}
    className={className}
  >
    {children}
  </motion.div>
);
