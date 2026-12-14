import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface CelebrationBurstProps {
  triggerKey: number;
}

const PARTICLES = [
  { x: -75, y: -55, color: '#F59E0B', shape: '★' },
  { x: 75, y: -60, color: '#10B981', shape: '✦' },
  { x: -45, y: -85, color: '#EC4899', shape: '●' },
  { x: 45, y: -88, color: '#0EA5E9', shape: '★' },
  { x: -92, y: -12, color: '#8B5CF6', shape: '✦' },
  { x: 92, y: -15, color: '#F43F5E', shape: '●' },
  { x: 0, y: -96, color: '#F59E0B', shape: '★' },
];

export const CelebrationBurst: React.FC<CelebrationBurstProps> = ({ triggerKey }) => {
  return (
    <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center overflow-hidden">
      <AnimatePresence>
        {triggerKey > 0 && (
          <div key={triggerKey} className="relative">
            {PARTICLES.map((p, idx) => (
              <motion.span
                key={idx}
                initial={{ opacity: 1, scale: 0.4, x: 0, y: 0, rotate: 0 }}
                animate={{
                  opacity: 0,
                  scale: 1.5,
                  x: p.x,
                  y: p.y,
                  rotate: idx % 2 === 0 ? 140 : -140,
                }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.75, ease: 'easeOut' }}
                style={{ color: p.color }}
                className="absolute text-2xl font-black select-none"
              >
                {p.shape}
              </motion.span>
            ))}
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
