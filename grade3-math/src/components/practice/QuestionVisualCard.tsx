import React from 'react';
import type { QuestionVisual } from '../../types/curriculum';
import { FractionSvg, StackedFraction } from '../math/FractionSvg';

export const QuestionVisualCard: React.FC<{ visual: QuestionVisual }> = ({ visual }) => {
  if (visual.type === 'fraction-circle' || visual.type === 'fraction-bar') {
    return (
      <div className="flex flex-col items-center justify-center py-3 px-4 rounded-2xl bg-[#FFFDF7] border border-[#EAE2D3]">
        <FractionSvg
          shape={visual.type === 'fraction-bar' ? 'bar' : 'pizza'}
          denominator={visual.denominator}
          shadedCount={visual.shaded}
          unequalParts={visual.unequalParts}
          size={165}
        />
      </div>
    );
  }

  if (visual.type === 'fraction-compare') {
    const [lN, lD] = visual.left;
    const [rN, rD] = visual.right;
    return (
      <div className="grid grid-cols-2 gap-4 py-3 px-4 rounded-2xl bg-[#FFFDF7] border border-[#EAE2D3] items-center">
        <div className="flex flex-col items-center space-y-2">
          <FractionSvg shape="bar" denominator={lD} shadedCount={lN} size={135} primaryColor="#F59E0B" />
          <StackedFraction numerator={lN} denominator={lD} size="sm" highlightNum />
        </div>
        <div className="flex flex-col items-center space-y-2">
          <FractionSvg shape="bar" denominator={rD} shadedCount={rN} size={135} primaryColor="#0EA5E9" />
          <StackedFraction numerator={rN} denominator={rD} size="sm" highlightDen />
        </div>
      </div>
    );
  }

  if (visual.type === 'vertical-calc') {
    const aStr = String(visual.a).padStart(4, ' ');
    const bStr = String(visual.b).padStart(4, ' ');
    const resStr =
      visual.showResult && visual.givenWrongResult !== undefined
        ? String(visual.givenWrongResult).padStart(4, ' ')
        : null;

    return (
      <div className="flex justify-center py-3 px-4 rounded-2xl bg-[#FFFDF7] border border-[#EAE2D3]">
        <div className="font-mono text-3xl font-extrabold text-stone-800 tracking-widest leading-snug select-none min-w-[160px]">
          <div className="text-right pr-2 whitespace-pre">{aStr}</div>
          <div className="flex justify-between items-center pr-2">
            <span className="text-amber-600 font-black text-2xl">{visual.op}</span>
            <span className="whitespace-pre">{bStr}</span>
          </div>
          <div className="border-t-[3px] border-stone-800 my-1.5" />
          {resStr ? (
            <div className="text-right pr-2 text-sky-700 whitespace-pre">{resStr}</div>
          ) : (
            <div className="text-right pr-2 text-stone-300 text-2xl">? ? ?</div>
          )}
        </div>
      </div>
    );
  }

  if (visual.type === 'clock-face') {
    const hAngle = ((visual.hour % 12) + visual.minute / 60) * 30;
    const mAngle = visual.minute * 6;
    const sAngle = (visual.second ?? 0) * 6;
    return (
      <div className="flex flex-col items-center justify-center py-3 px-4 rounded-2xl bg-[#FFFDF7] border border-[#EAE2D3]">
        <svg viewBox="0 0 160 160" width={140} height={140} className="select-none">
          <circle cx={80} cy={80} r={72} fill="#FFFFFF" stroke="#D97706" strokeWidth={4} />
          {Array.from({ length: 12 }).map((_, i) => {
            const ang = ((i + 1) * 30 - 90) * (Math.PI / 180);
            const tx = 80 + 54 * Math.cos(ang);
            const ty = 80 + 54 * Math.sin(ang) + 4;
            return (
              <text key={i} x={tx} y={ty} textAnchor="middle" fontSize="11" fontWeight="800" fill="#57534E">
                {i + 1}
              </text>
            );
          })}
          {/* Hour hand */}
          <line
            x1={80}
            y1={80}
            x2={80 + 34 * Math.sin((hAngle * Math.PI) / 180)}
            y2={80 - 34 * Math.cos((hAngle * Math.PI) / 180)}
            stroke="#1F2937"
            strokeWidth={4.5}
            strokeLinecap="round"
          />
          {/* Minute hand */}
          <line
            x1={80}
            y1={80}
            x2={80 + 50 * Math.sin((mAngle * Math.PI) / 180)}
            y2={80 - 50 * Math.cos((mAngle * Math.PI) / 180)}
            stroke="#0EA5E9"
            strokeWidth={3}
            strokeLinecap="round"
          />
          {visual.second !== undefined && (
            <line
              x1={80}
              y1={80}
              x2={80 + 58 * Math.sin((sAngle * Math.PI) / 180)}
              y2={80 - 58 * Math.cos((sAngle * Math.PI) / 180)}
              stroke="#F43F5E"
              strokeWidth={1.8}
              strokeLinecap="round"
            />
          )}
          <circle cx={80} cy={80} r={4} fill="#1F2937" />
        </svg>
      </div>
    );
  }

  if (visual.type === 'rect-grid') {
    const cell = 24;
    const cols = Math.min(10, Math.max(1, visual.width));
    const rows = Math.min(6, Math.max(1, visual.height));
    const w = cols * cell;
    const h = rows * cell;
    const unit = visual.unitLabel ?? '厘米';
    return (
      <div className="flex flex-col items-center justify-center py-3 px-4 rounded-2xl bg-[#FFFDF7] border border-[#EAE2D3]">
        <svg viewBox={`0 0 ${w + 76} ${h + 44}`} className="max-w-[320px] w-full h-auto select-none">
          <g transform="translate(22, 14)">
            <rect
              x={0}
              y={0}
              width={w}
              height={h}
              fill={visual.highlight === 'area' ? '#D1FAE5' : '#FEF3C7'}
              stroke={visual.highlight === 'perimeter' ? '#EA580C' : '#059669'}
              strokeWidth={visual.highlight === 'perimeter' ? 4 : 2.5}
            />
            {Array.from({ length: cols - 1 }).map((_, c) => (
              <line key={`c-${c}`} x1={(c + 1) * cell} y1={0} x2={(c + 1) * cell} y2={h} stroke="#A8A29E" strokeWidth={1} strokeDasharray="3 2" />
            ))}
            {Array.from({ length: rows - 1 }).map((_, r) => (
              <line key={`r-${r}`} x1={0} y1={(r + 1) * cell} x2={w} y2={(r + 1) * cell} stroke="#A8A29E" strokeWidth={1} strokeDasharray="3 2" />
            ))}
            <text x={w / 2} y={h + 18} textAnchor="middle" fontSize="12" fontWeight="800" fill="#B45309">
              长 {visual.width} {unit}
            </text>
            <text x={w + 8} y={h / 2 + 4} textAnchor="start" fontSize="12" fontWeight="800" fill="#0369A1">
              宽 {visual.height} {unit}
            </text>
          </g>
        </svg>
      </div>
    );
  }

  return null;
};
