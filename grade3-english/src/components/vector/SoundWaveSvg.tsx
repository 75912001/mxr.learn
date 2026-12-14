import React from 'react';

interface SoundWaveSvgProps {
  active: boolean;
  className?: string;
}

export const SoundWaveSvg: React.FC<SoundWaveSvgProps> = ({ active, className = 'w-5 h-5' }) => {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      {[
        { x: 3, h: 8, delay: '0ms' },
        { x: 8, h: 15, delay: '120ms' },
        { x: 13, h: 19, delay: '240ms' },
        { x: 18, h: 12, delay: '80ms' },
      ].map((bar, idx) => (
        <rect
          key={idx}
          x={bar.x}
          y={22 - bar.h}
          width="3"
          height={bar.h}
          rx="1.5"
          fill="currentColor"
          className={active ? 'animate-sound-bar' : 'opacity-65'}
          style={active ? { animationDelay: bar.delay } : undefined}
        />
      ))}
    </svg>
  );
};
