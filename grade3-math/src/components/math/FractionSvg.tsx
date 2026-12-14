import React from 'react';

interface FractionSvgProps {
  shape?: 'pizza' | 'bar';
  denominator: number;
  shadedCount?: number;
  shadedIndices?: number[];
  secondaryIndices?: number[];
  crossedIndices?: number[];
  unequalParts?: boolean;
  interactive?: boolean;
  onToggleIndex?: (index: number) => void;
  size?: number;
  primaryColor?: string;
  secondaryColor?: string;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function buildSectorPath(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number
): string {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
}

/** Generate deliberately unequal weights summing to 1 so kids clearly spot non-equal divisions */
function getSliceAngles(denominator: number, unequal: boolean): [number, number][] {
  const out: [number, number][] = [];
  if (!unequal) {
    const step = 360 / denominator;
    for (let i = 0; i < denominator; i++) {
      out.push([i * step, (i + 1) * step]);
    }
    return out;
  }
  // Skew first slice significantly smaller or larger
  const rawWeights = Array.from({ length: denominator }, (_, i) =>
    i === 0 ? 0.45 : i === 1 ? 1.65 : 0.9 + ((i % 2) * 0.25)
  );
  const total = rawWeights.reduce((acc, w) => acc + w, 0);
  let cursor = 0;
  for (const w of rawWeights) {
    const span = (w / total) * 360;
    out.push([cursor, cursor + span]);
    cursor += span;
  }
  return out;
}

export const FractionSvg: React.FC<FractionSvgProps> = ({
  shape = 'pizza',
  denominator,
  shadedCount,
  shadedIndices,
  secondaryIndices = [],
  crossedIndices = [],
  unequalParts = false,
  interactive = false,
  onToggleIndex,
  size = 180,
  primaryColor = '#F59E0B',
  secondaryColor = '#0EA5E9',
}) => {
  const safeDen = Math.max(2, Math.min(12, denominator));
  const primarySet = new Set<number>(
    shadedIndices ??
      Array.from({ length: Math.max(0, Math.min(safeDen, shadedCount ?? 0)) }, (_, i) => i)
  );
  const secondarySet = new Set<number>(secondaryIndices);
  const crossedSet = new Set<number>(crossedIndices);

  if (shape === 'bar') {
    const width = Math.max(220, size * 1.45);
    const height = 64;
    const pad = 6;
    const innerW = width - pad * 2;
    const rawWeights = unequalParts
      ? Array.from({ length: safeDen }, (_, i) => (i === 0 ? 0.45 : i === 1 ? 1.65 : 0.95))
      : Array.from({ length: safeDen }, () => 1);
    const totalW = rawWeights.reduce((a, b) => a + b, 0);

    let xCursor = pad;
    return (
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full max-w-[340px] h-auto select-none"
        role="img"
        aria-label={`分数条，共${safeDen}份`}
      >
        {rawWeights.map((w, idx) => {
          const segW = (w / totalW) * innerW;
          const x = xCursor;
          xCursor += segW;
          const isPrimary = primarySet.has(idx);
          const isSecondary = secondarySet.has(idx);
          const isCrossed = crossedSet.has(idx);
          const fill = isSecondary
            ? secondaryColor
            : isPrimary
              ? primaryColor
              : '#FFFDF7';
          return (
            <g
              key={idx}
              onClick={() => interactive && onToggleIndex?.(idx)}
              className={interactive ? 'cursor-pointer transition-opacity hover:opacity-85' : ''}
            >
              <rect
                x={x}
                y={pad}
                width={segW}
                height={height - pad * 2}
                fill={fill}
                fillOpacity={isCrossed ? 0.3 : isPrimary || isSecondary ? 0.88 : 1}
                stroke="#78716C"
                strokeWidth={2}
                rx={idx === 0 || idx === safeDen - 1 ? 4 : 0}
              />
              {isCrossed && (
                <g stroke="#E11D48" strokeWidth={3} strokeLinecap="round">
                  <line x1={x + 6} y1={pad + 8} x2={x + segW - 6} y2={height - pad - 8} />
                  <line x1={x + segW - 6} y1={pad + 8} x2={x + 6} y2={height - pad - 8} />
                </g>
              )}
              {!unequalParts && safeDen <= 10 && (
                <text
                  x={x + segW / 2}
                  y={height / 2 + 5}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="700"
                  fill={isPrimary || isSecondary ? '#FFFFFF' : '#78716C'}
                >
                  1/{safeDen}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    );
  }

  // Circular Pizza View
  const cx = 100;
  const cy = 100;
  const r = 84;
  const slices = getSliceAngles(safeDen, unequalParts);

  return (
    <svg
      viewBox="0 0 200 200"
      width={size}
      height={size}
      className="select-none drop-shadow-sm"
      role="img"
      aria-label={`分数圆形图，共${safeDen}份`}
    >
      {/* Outer pizza crust */}
      <circle cx={cx} cy={cy} r={r + 6} fill="#FDE68A" stroke="#D97706" strokeWidth={2.5} />
      {slices.map(([startAngle, endAngle], idx) => {
        const isPrimary = primarySet.has(idx);
        const isSecondary = secondarySet.has(idx);
        const isCrossed = crossedSet.has(idx);
        const fill = isSecondary
          ? secondaryColor
          : isPrimary
            ? primaryColor
            : '#FFFDF7';
        const midAngle = (startAngle + endAngle) / 2;
        const labelPos = polarToCartesian(cx, cy, r * 0.62, midAngle);

        return (
          <g
            key={idx}
            onClick={() => interactive && onToggleIndex?.(idx)}
            className={interactive ? 'cursor-pointer transition-opacity hover:opacity-85' : ''}
          >
            <path
              d={buildSectorPath(cx, cy, r, startAngle, endAngle)}
              fill={fill}
              fillOpacity={isCrossed ? 0.3 : isPrimary || isSecondary ? 0.9 : 1}
              stroke="#78716C"
              strokeWidth={2}
            />
            {isCrossed && (
              <text
                x={labelPos.x}
                y={labelPos.y + 6}
                textAnchor="middle"
                fontSize="22"
                fontWeight="900"
                fill="#E11D48"
              >
                ×
              </text>
            )}
            {!isCrossed && !unequalParts && safeDen <= 8 && (
              <text
                x={labelPos.x}
                y={labelPos.y + 4}
                textAnchor="middle"
                fontSize="11"
                fontWeight="800"
                fill={isPrimary || isSecondary ? '#FFFFFF' : '#A8A29E'}
              >
                1/{safeDen}
              </text>
            )}
          </g>
        );
      })}
      <circle cx={cx} cy={cy} r={4} fill="#78716C" />
    </svg>
  );
};

/** Pretty stacked fraction display for Grade 3 readability */
export const StackedFraction: React.FC<{
  numerator: number | string;
  denominator: number | string;
  size?: 'sm' | 'md' | 'lg';
  highlightNum?: boolean;
  highlightDen?: boolean;
}> = ({ numerator, denominator, size = 'md', highlightNum, highlightDen }) => {
  const numCls =
    size === 'lg' ? 'text-3xl' : size === 'sm' ? 'text-sm' : 'text-xl';
  const lineCls = size === 'lg' ? 'w-10 border-t-[3px]' : size === 'sm' ? 'w-5 border-t-2' : 'w-7 border-t-2';
  return (
    <span className="inline-flex flex-col items-center leading-none align-middle mx-1 font-extrabold">
      <span className={`${numCls} ${highlightNum ? 'text-amber-600' : 'text-stone-800'}`}>
        {numerator}
      </span>
      <span className={`${lineCls} border-stone-800 my-1`} />
      <span className={`${numCls} ${highlightDen ? 'text-sky-600' : 'text-stone-800'}`}>
        {denominator}
      </span>
    </span>
  );
};
