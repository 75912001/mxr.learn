import React, { useState } from 'react';
import { motion } from 'framer-motion';
import type { UnitDefinition } from '../../types/curriculum';

interface UnitVectorSceneProps {
  unit: UnitDefinition;
  onSpeak?: (text: string) => void;
}

/**
 * Interactive SVG + Framer Motion vector illustration stage tailored to each of the 12 PEP Grade 3 units.
 * Pure lightweight vector art — zero WebGL/3D overhead, crisp on tablets and desktops.
 */
export const UnitVectorScene: React.FC<UnitVectorSceneProps> = ({ unit, onSpeak }) => {
  const [mixA, setMixA] = useState<'red' | 'yellow' | 'blue'>('red');
  const [mixB, setMixB] = useState<'red' | 'yellow' | 'blue'>('blue');
  const [prepPos, setPrepPos] = useState<'in' | 'on' | 'under'>('on');
  const [waterDrops, setWaterDrops] = useState(0);

  const getMixedResult = (): { color: string; name: string; sentence: string } => {
    const pair = [mixA, mixB].sort().join('+');
    if (pair === 'blue+red') return { color: '#9333EA', name: 'purple', sentence: 'Red and blue make purple.' };
    if (pair === 'red+yellow') return { color: '#F97316', name: 'orange', sentence: 'Red and yellow make orange.' };
    if (pair === 'blue+yellow') return { color: '#16A34A', name: 'green', sentence: 'Yellow and blue make green.' };
    const map = {
      red: { color: '#EF4444', name: 'red', sentence: 'It is red.' },
      yellow: { color: '#EAB308', name: 'yellow', sentence: 'It is yellow.' },
      blue: { color: '#2563EB', name: 'blue', sentence: 'It is blue.' },
    };
    return map[mixA];
  };

  if (unit.sceneTheme === 'colours') {
    const mixed = getMixedResult();
    const hexMap = { red: '#EF4444', yellow: '#FACC15', blue: '#3B82F6' };
    return (
      <div className="rounded-3xl bg-gradient-to-br from-fuchsia-50 via-white to-violet-50 border border-violet-200 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="text-xs font-black text-violet-700">🎨 互动矢量调色魔法台（点击切换两滴颜料）</div>
          <button
            type="button"
            onClick={() => onSpeak?.(mixed.sentence)}
            className="px-3 py-1 rounded-full bg-violet-600 text-white text-xs font-bold hover:bg-violet-700 transition"
          >
            🔊 朗读：{mixed.sentence}
          </button>
        </div>
        <svg viewBox="0 0 420 150" className="w-full h-36 md:h-40">
          <defs>
            <filter id="softGlow">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <rect x="8" y="8" width="404" height="134" rx="22" fill="#FFFFFF" stroke="#DDD6FE" strokeWidth="2" />
          {/* Left Drop */}
          <motion.circle
            cx="95"
            cy="75"
            r="36"
            fill={hexMap[mixA]}
            animate={{ scale: [1, 1.06, 1] }}
            transition={{ repeat: Infinity, duration: 2.2 }}
          />
          <text x="95" y="80" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="900">
            {mixA}
          </text>
          <text x="155" y="82" textAnchor="middle" fill="#6D28D9" fontSize="24" fontWeight="900">
            +
          </text>
          {/* Middle Drop */}
          <motion.circle
            cx="215"
            cy="75"
            r="36"
            fill={hexMap[mixB]}
            animate={{ scale: [1, 1.06, 1] }}
            transition={{ repeat: Infinity, duration: 2.2, delay: 0.4 }}
          />
          <text x="215" y="80" textAnchor="middle" fill={mixB === 'yellow' ? '#1F2937' : '#FFFFFF'} fontSize="14" fontWeight="900">
            {mixB}
          </text>
          <text x="275" y="82" textAnchor="middle" fill="#6D28D9" fontSize="24" fontWeight="900">
            =
          </text>
          {/* Result Drop */}
          <motion.circle
            key={mixed.name}
            cx="340"
            cy="75"
            r="42"
            fill={mixed.color}
            filter="url(#softGlow)"
            initial={{ scale: 0.7 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 16 }}
          />
          <text x="340" y="81" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontWeight="900">
            {mixed.name}
          </text>
        </svg>
        <div className="flex flex-wrap items-center justify-center gap-4 mt-2">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-stone-500">颜料 A：</span>
            {(['red', 'yellow', 'blue'] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setMixA(c);
                  onSpeak?.(c);
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${
                  mixA === c ? 'bg-stone-800 text-white border-stone-800' : 'bg-white text-stone-600 border-stone-200'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-stone-500">颜料 B：</span>
            {(['red', 'yellow', 'blue'] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setMixB(c);
                  onSpeak?.(c);
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${
                  mixB === c ? 'bg-stone-800 text-white border-stone-800' : 'bg-white text-stone-600 border-stone-200'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (unit.sceneTheme === 'toys') {
    const posConfig = {
      in: { x: 205, y: 92, label: 'The ball is in the box.', zh: '球在盒子里面（in）' },
      on: { x: 205, y: 42, label: 'The ball is on the box.', zh: '球在盒子上面（on）' },
      under: { x: 205, y: 138, label: 'The ball is under the desk.', zh: '球在桌子下面（under）' },
    }[prepPos];

    return (
      <div className="rounded-3xl bg-gradient-to-br from-teal-50 via-white to-emerald-50 border border-teal-200 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <div className="text-xs font-black text-teal-800">🧸 方位介词矢量舞台（点击切换 in / on / under）</div>
          <button
            type="button"
            onClick={() => onSpeak?.(posConfig.label)}
            className="px-3 py-1 rounded-full bg-teal-600 text-white text-xs font-bold hover:bg-teal-700"
          >
            🔊 {posConfig.label}
          </button>
        </div>
        <svg viewBox="0 0 420 165" className="w-full h-40">
          <rect x="8" y="8" width="404" height="149" rx="22" fill="#FFFFFF" stroke="#99F6E4" strokeWidth="2" />
          {/* Desk / Shelf platform */}
          <rect x="110" y="114" width="200" height="10" rx="5" fill="#B45309" />
          <rect x="125" y="124" width="10" height="30" rx="3" fill="#92400E" />
          <rect x="285" y="124" width="10" height="30" rx="3" fill="#92400E" />
          {/* Open Box on desk */}
          <rect x="165" y="64" width="80" height="50" rx="8" fill="#FDE68A" stroke="#D97706" strokeWidth="2.5" />
          <text x="205" y="106" textAnchor="middle" fill="#92400E" fontSize="11" fontWeight="800">
            TOY BOX
          </text>
          {/* Animated Ball */}
          <motion.g
            animate={{ x: posConfig.x - 205, y: posConfig.y - 92 }}
            transition={{ type: 'spring', stiffness: 220, damping: 18 }}
          >
            <circle cx="205" cy="92" r="18" fill="#F43F5E" stroke="#FFFFFF" strokeWidth="3" />
            <path d="M193 92 Q205 80 217 92" stroke="#FFFFFF" strokeWidth="2" fill="none" />
            <path d="M193 92 Q205 104 217 92" stroke="#FFFFFF" strokeWidth="2" fill="none" />
          </motion.g>
          {/* Box Front translucent overlay when "in" */}
          {prepPos === 'in' && (
            <rect x="165" y="84" width="80" height="30" rx="4" fill="#F59E0B" fillOpacity="0.55" />
          )}
        </svg>
        <div className="flex items-center justify-center gap-2 mt-2">
          {(['in', 'on', 'under'] as const).map((pos) => (
            <button
              key={pos}
              type="button"
              onClick={() => {
                setPrepPos(pos);
                onSpeak?.(
                  pos === 'in'
                    ? 'The ball is in the box.'
                    : pos === 'on'
                      ? 'The ball is on the box.'
                      : 'The ball is under the desk.'
                );
              }}
              className={`touch-btn px-4 py-1.5 rounded-xl text-sm font-black transition ${
                prepPos === pos
                  ? 'bg-teal-600 text-white shadow-sm'
                  : 'bg-white border border-teal-200 text-teal-800 hover:bg-teal-50'
              }`}
            >
              {pos}（{pos === 'in' ? '里面' : pos === 'on' ? '上面' : '下面'}）
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (unit.sceneTheme === 'plants') {
    const stemHeight = Math.min(68, 28 + waterDrops * 14);
    return (
      <div className="rounded-3xl bg-gradient-to-br from-lime-50 via-white to-emerald-50 border border-lime-200 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <div className="text-xs font-black text-lime-800">🌻 植物成长矢量动画（点击浇水观察小花长大）</div>
          <button
            type="button"
            onClick={() => {
              setWaterDrops((n) => (n >= 3 ? 0 : n + 1));
              onSpeak?.('Plants need air, water and sun. We can water the flowers!');
            }}
            className="px-3 py-1 rounded-full bg-lime-600 text-white text-xs font-bold hover:bg-lime-700"
          >
            💧 Water the flower! ({waterDrops}/3)
          </button>
        </div>
        <svg viewBox="0 0 420 150" className="w-full h-36">
          <rect x="8" y="8" width="404" height="134" rx="22" fill="#F0FDF4" stroke="#BBF7D0" strokeWidth="2" />
          {/* Animated Sun */}
          <motion.g
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 18, ease: 'linear' }}
            style={{ transformOrigin: '70px 44px' }}
          >
            <circle cx="70" cy="44" r="18" fill="#FACC15" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <line
                key={deg}
                x1="70"
                y1="18"
                x2="70"
                y2="24"
                stroke="#F59E0B"
                strokeWidth="3"
                strokeLinecap="round"
                transform={`rotate(${deg} 70 44)`}
              />
            ))}
          </motion.g>
          <text x="70" y="76" textAnchor="middle" fill="#B45309" fontSize="11" fontWeight="800">
            sun
          </text>
          {/* Air breeze */}
          <motion.path
            d="M120 45 Q150 32 180 45"
            stroke="#38BDF8"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
            animate={{ x: [0, 14, 0], opacity: [0.4, 1, 0.4] }}
            transition={{ repeat: Infinity, duration: 2.6 }}
          />
          <text x="150" y="64" textAnchor="middle" fill="#0284C7" fontSize="11" fontWeight="800">
            air
          </text>
          {/* Soil & Pot */}
          <rect x="24" y="122" width="372" height="18" rx="9" fill="#86EFAC" />
          <path d="M250 100 L310 100 L300 130 L260 130 Z" fill="#D97706" />
          {/* Growing Stem */}
          <motion.line
            x1="280"
            y1="100"
            x2="280"
            animate={{ y2: 100 - stemHeight }}
            stroke="#16A34A"
            strokeWidth="6"
            strokeLinecap="round"
          />
          {/* Blooming Flower */}
          <motion.g
            animate={{ y: 100 - stemHeight, scale: 0.7 + waterDrops * 0.14 }}
            transition={{ type: 'spring', stiffness: 180, damping: 14 }}
          >
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <circle
                key={deg}
                cx={280 + Math.cos((deg * Math.PI) / 180) * 14}
                cy={Math.sin((deg * Math.PI) / 180) * 14}
                r="9"
                fill="#F472B6"
              />
            ))}
            <circle cx="280" cy="0" r="10" fill="#FACC15" />
          </motion.g>
          {/* Water label */}
          <text x="355" y="54" textAnchor="middle" fill="#0EA5E9" fontSize="22">
            💧
          </text>
          <text x="355" y="74" textAnchor="middle" fill="#0369A1" fontSize="11" fontWeight="800">
            water
          </text>
        </svg>
      </div>
    );
  }

  // Rich general animated storybook banner with floating interactive vocab bubbles for all other themes
  const featured = unit.vocab.slice(0, 4);
  return (
    <div
      className="rounded-3xl border p-4 relative overflow-hidden"
      style={{
        background: `linear-gradient(135deg, ${unit.accentHex}14 0%, #FFFFFF 55%, ${unit.accentHex}10 100%)`,
        borderColor: `${unit.accentHex}38`,
      }}
    >
      <svg viewBox="0 0 460 140" className="w-full h-32 md:h-36">
        {/* Decorative vector clouds / arcs */}
        <motion.circle
          cx="52"
          cy="34"
          r="26"
          fill={unit.accentHex}
          fillOpacity="0.1"
          animate={{ y: [0, -6, 0] }}
          transition={{ repeat: Infinity, duration: 3.4, ease: 'easeInOut' }}
        />
        <motion.circle
          cx="412"
          cy="108"
          r="34"
          fill={unit.accentHex}
          fillOpacity="0.12"
          animate={{ y: [0, 6, 0] }}
          transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
        />
        {/* Connecting phonics wave arc */}
        <motion.path
          d="M45 96 Q150 38 230 82 T415 62"
          fill="none"
          stroke={unit.accentHex}
          strokeOpacity="0.32"
          strokeWidth="3"
          strokeDasharray="6 6"
          animate={{ strokeDashoffset: [0, -24] }}
          transition={{ repeat: Infinity, duration: 2.5, ease: 'linear' }}
        />
        {/* Floating vocab badges inside the SVG scene */}
        {featured.map((v, idx) => {
          const cx = 75 + idx * 104;
          const cy = idx % 2 === 0 ? 66 : 76;
          return (
            <motion.g
              key={v.word}
              animate={{ y: [0, idx % 2 === 0 ? -5 : 5, 0] }}
              transition={{ repeat: Infinity, duration: 2.6 + idx * 0.35, ease: 'easeInOut' }}
              className="cursor-pointer"
              onClick={() => onSpeak?.(v.word)}
            >
              <rect
                x={cx - 42}
                y={cy - 34}
                width="84"
                height="72"
                rx="18"
                fill="#FFFFFF"
                stroke={unit.accentHex}
                strokeOpacity="0.35"
                strokeWidth="2"
              />
              <text x={cx} y={cy - 4} textAnchor="middle" fontSize="24">
                {v.emoji}
              </text>
              <text x={cx} y={cy + 18} textAnchor="middle" fill="#1F2937" fontSize="12" fontWeight="900">
                {v.word}
              </text>
              <text x={cx} y={cy + 31} textAnchor="middle" fill="#6B7280" fontSize="9.5" fontWeight="700">
                {v.zh}
              </text>
            </motion.g>
          );
        })}
      </svg>
      <div className="text-center text-xs font-semibold text-stone-500 -mt-1">
        👆 点击场景里任意词卡即可听纯正英语点读
      </div>
    </div>
  );
};
