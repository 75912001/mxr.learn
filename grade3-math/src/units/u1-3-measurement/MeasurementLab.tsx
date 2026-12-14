import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, Scale } from 'lucide-react';
import type { GuidedTask, LabPreset } from '../../types/curriculum';
import { LabModeHeader } from '../../components/labs/LabModeHeader';

interface MeasurementLabProps {
  guidedTasks: GuidedTask[];
  completedTaskIds: string[];
  onCompleteTask: (taskId: string) => void;
  externalPreset?: LabPreset | null;
}

const SCALE_ITEMS = [
  { id: 'rice', name: '一袋大米', weight: 100, icon: '🌾' },
  { id: 'calf', name: '一头小牛', weight: 250, icon: '🐄' },
  { id: 'moto', name: '电动三轮', weight: 200, icon: '🛵' },
  { id: 'kid', name: '三年级学生', weight: 25, icon: '🧒' },
];

export const MeasurementLab: React.FC<MeasurementLabProps> = ({
  guidedTasks,
  completedTaskIds,
  onCompleteTask,
  externalPreset,
}) => {
  const [mode, setMode] = useState<'guided' | 'free'>(externalPreset ? 'free' : 'guided');
  const [activeTaskIdx, setActiveTaskIdx] = useState(0);

  const initP =
    externalPreset?.unitId === 'u1-3-measurement'
      ? externalPreset
      : guidedTasks[0]?.preset?.unitId === 'u1-3-measurement'
        ? guidedTasks[0].preset
        : { unitId: 'u1-3-measurement' as const, mode: 'ruler' as const, startCm: 0, lengthMm: 34 };

  const [tab, setTab] = useState<'ruler' | 'scale'>(initP.mode);
  const [startCm, setStartCm] = useState(initP.startCm ?? 0);
  const [lengthMm, setLengthMm] = useState(initP.lengthMm ?? 34);
  const [verifiedRuler, setVerifiedRuler] = useState(false);

  const [loadedItems, setLoadedItems] = useState<{ name: string; weight: number; icon: string }[]>([]);

  const onCompleteRef = useRef(onCompleteTask);
  onCompleteRef.current = onCompleteTask;

  useEffect(() => {
    if (externalPreset && externalPreset.unitId === 'u1-3-measurement') {
      setMode('free');
      setTab(externalPreset.mode);
      if (externalPreset.startCm !== undefined) setStartCm(externalPreset.startCm);
      if (externalPreset.lengthMm !== undefined) setLengthMm(externalPreset.lengthMm);
      setVerifiedRuler(true);
    }
  }, [externalPreset]);

  useEffect(() => {
    if (mode !== 'guided') return;
    const t = guidedTasks[activeTaskIdx] ?? guidedTasks[0];
    if (t && t.preset.unitId === 'u1-3-measurement') {
      setTab(t.preset.mode);
      setStartCm(t.preset.startCm ?? 0);
      setLengthMm(t.preset.lengthMm ?? 34);
      setVerifiedRuler(false);
      setLoadedItems([]);
    }
  }, [mode, activeTaskIdx, guidedTasks]);

  const totalKg = loadedItems.reduce((s, x) => s + x.weight, 0);
  const activeTask = guidedTasks[activeTaskIdx];

  useEffect(() => {
    if (mode !== 'guided' || !activeTask || completedTaskIds.includes(activeTask.id)) return;
    if (activeTask.id === 'meas-ruler-1' && startCm >= 1 && verifiedRuler) {
      onCompleteRef.current(activeTask.id);
    } else if (activeTask.id === 'meas-km-1' && lengthMm === 50) {
      onCompleteRef.current(activeTask.id);
    } else if (activeTask.id === 'meas-ton-1' && totalKg === 1000) {
      onCompleteRef.current(activeTask.id);
    }
  }, [mode, activeTask, completedTaskIds, startCm, verifiedRuler, lengthMm, totalKg]);

  const endMmTotal = startCm * 10 + lengthMm;
  const endCmPart = Math.floor(endMmTotal / 10);
  const endMmPart = endMmTotal % 10;
  const lenCmPart = Math.floor(lengthMm / 10);
  const lenMmPart = lengthMm % 10;

  const narration =
    tab === 'ruler'
      ? `铅笔左端在 ${startCm} 厘米，右端在 ${endCmPart} 厘米 ${endMmPart} 毫米。用终点减起点，真实长度是 ${lenCmPart} 厘米 ${lenMmPart} 毫米，也就是 ${lengthMm} 毫米！`
      : `地磅秤当前总重 ${totalKg} 千克。${totalKg === 1000 ? '正好等于 1 吨！' : totalKg > 1000 ? '超重啦，超过了 1 吨！' : `还差 ${1000 - totalKg} 千克凑满 1 吨！`}`;

  return (
    <div className="space-y-5">
      <LabModeHeader
        mode={mode}
        onModeChange={setMode}
        guidedTasks={guidedTasks}
        activeTaskIdx={activeTaskIdx}
        onSelectTask={setActiveTaskIdx}
        completedTaskIds={completedTaskIds}
        narration={narration}
      />

      {mode === 'free' && (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab('ruler')}
            className={`touch-btn px-4 py-2 rounded-xl text-sm font-bold border ${
              tab === 'ruler' ? 'bg-sky-600 text-white border-sky-700' : 'bg-white text-stone-700 border-stone-200'
            }`}
          >
            📏 放大镜互动直尺（厘米/毫米）
          </button>
          <button
            type="button"
            onClick={() => setTab('scale')}
            className={`touch-btn px-4 py-2 rounded-xl text-sm font-bold border ${
              tab === 'scale' ? 'bg-sky-600 text-white border-sky-700' : 'bg-white text-stone-700 border-stone-200'
            }`}
          >
            ⚖️ 1 吨地磅秤（1000 千克）
          </button>
        </div>
      )}

      {tab === 'ruler' ? (
        <div className="paper-card rounded-2xl p-5 space-y-5">
          {/* SVG Magnifier Ruler (0 to 12 cm, 120 mm) */}
          <div className="overflow-x-auto pb-2">
            <svg viewBox="0 0 640 155" className="w-full min-w-[540px] h-auto select-none">
              {/* Pencil object above ruler */}
              <g transform={`translate(${20 + startCm * 50}, 20)`}>
                <rect
                  x={0}
                  y={8}
                  width={Math.max(10, lengthMm * 5 - 14)}
                  height={26}
                  rx={4}
                  fill="#F59E0B"
                  stroke="#B45309"
                  strokeWidth={2}
                />
                <polygon
                  points={`${Math.max(10, lengthMm * 5 - 14)},8 ${lengthMm * 5},21 ${Math.max(
                    10,
                    lengthMm * 5 - 14
                  )},34`}
                  fill="#FDE68A"
                  stroke="#B45309"
                  strokeWidth={2}
                />
                <polygon
                  points={`${Math.max(10, lengthMm * 5 - 5)},16 ${lengthMm * 5},21 ${Math.max(
                    10,
                    lengthMm * 5 - 5
                  )},26`}
                  fill="#1F2937"
                />
                <text
                  x={(lengthMm * 5) / 2 - 4}
                  y={25}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="800"
                  fill="#FFFFFF"
                >
                  {lengthMm} 毫米
                </text>
              </g>

              {/* Dashed alignment lines */}
              <line
                x1={20 + startCm * 50}
                y1={46}
                x2={20 + startCm * 50}
                y2={85}
                stroke="#E11D48"
                strokeWidth={2}
                strokeDasharray="4 3"
              />
              <line
                x1={20 + endMmTotal * 5}
                y1={46}
                x2={20 + endMmTotal * 5}
                y2={85}
                stroke="#0284C7"
                strokeWidth={2}
                strokeDasharray="4 3"
              />

              {/* Ruler Body */}
              <rect x={10} y={80} width={620} height={60} rx={8} fill="#FEF3C7" stroke="#D97706" strokeWidth={2.5} />
              {Array.from({ length: 121 }).map((_, mm) => {
                const x = 20 + mm * 5;
                const isCm = mm % 10 === 0;
                const isHalf = mm % 5 === 0 && !isCm;
                const tickH = isCm ? 24 : isHalf ? 16 : 10;
                return (
                  <g key={mm}>
                    <line
                      x1={x}
                      y1={80}
                      x2={x}
                      y2={80 + tickH}
                      stroke={isCm ? '#78350F' : '#B45309'}
                      strokeWidth={isCm ? 2 : 1}
                    />
                    {isCm && (
                      <text x={x} y={124} textAnchor="middle" fontSize="13" fontWeight="800" fill="#78350F">
                        {mm / 10}
                      </text>
                    )}
                  </g>
                );
              })}
              <text x={600} y={136} fontSize="10" fontWeight="700" fill="#92400E">
                cm
              </text>
            </svg>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="rounded-xl bg-rose-50/60 border border-rose-200 p-3.5 block space-y-1.5">
              <div className="flex justify-between text-xs font-extrabold text-rose-900">
                <span>起点刻度（断尺模拟）：</span>
                <span>{startCm} 厘米</span>
              </div>
              <input
                type="range"
                min={0}
                max={4}
                value={startCm}
                onChange={(e) => setStartCm(Number(e.target.value))}
                className="w-full accent-rose-500"
              />
            </label>
            <label className="rounded-xl bg-sky-50/60 border border-sky-200 p-3.5 block space-y-1.5">
              <div className="flex justify-between text-xs font-extrabold text-sky-900">
                <span>铅笔真实长度：</span>
                <span>
                  {lenCmPart} 厘米 {lenMmPart} 毫米（{lengthMm} mm）
                </span>
              </div>
              <input
                type="range"
                min={12}
                max={75}
                value={lengthMm}
                onChange={(e) => setLengthMm(Number(e.target.value))}
                className="w-full accent-sky-600"
              />
            </label>
          </div>

          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm font-bold text-stone-800">
              终点（<span className="text-sky-700">{endCmPart}cm {endMmPart}mm</span>） − 起点（
              <span className="text-rose-600">{startCm}cm</span>） ={' '}
              <span className="text-emerald-700 text-base font-black">
                {lenCmPart} 厘米 {lenMmPart} 毫米 = {lengthMm} 毫米
              </span>
            </div>
            <button
              type="button"
              onClick={() => setVerifiedRuler(true)}
              className="touch-btn px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-xs shadow-xs"
            >
              ✓ 验证终点减起点公式
            </button>
          </div>
        </div>
      ) : (
        <div className="paper-card rounded-2xl p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 font-black text-stone-800">
              <Scale className="w-5 h-5 text-amber-600" />
              目标：往小货车地磅上凑满正好 <span className="text-rose-600">1 吨（1000 千克）</span>
            </div>
            <button
              type="button"
              onClick={() => setLoadedItems([])}
              className="touch-btn px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-xs font-bold text-stone-700 inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" /> 清空货车
            </button>
          </div>

          {/* Progress Gauge */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm font-black">
              <span>
                当前载重：
                <span
                  className={
                    totalKg === 1000
                      ? 'text-emerald-600 text-xl'
                      : totalKg > 1000
                        ? 'text-rose-600 text-xl'
                        : 'text-amber-600 text-xl'
                  }
                >
                  {totalKg} 千克
                </span>
              </span>
              <span className="text-stone-500">1 吨 = 1000 千克</span>
            </div>
            <div className="w-full h-5 rounded-full bg-stone-100 border border-stone-200 overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  totalKg === 1000
                    ? 'bg-emerald-500'
                    : totalKg > 1000
                      ? 'bg-rose-500'
                      : 'bg-amber-400'
                }`}
                style={{ width: `${Math.min(100, (totalKg / 1000) * 100)}%` }}
              />
            </div>
          </div>

          {/* Cargo Selector */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {SCALE_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLoadedItems((prev) => [...prev, item])}
                className="touch-btn p-3.5 rounded-2xl bg-white border-2 border-stone-200 hover:border-amber-400 text-center space-y-1 transition active:scale-95"
              >
                <div className="text-3xl">{item.icon}</div>
                <div className="text-sm font-black text-stone-800">{item.name}</div>
                <div className="text-xs font-extrabold text-sky-700">+{item.weight} 千克</div>
              </button>
            ))}
          </div>

          {/* Loaded Cargo Tray */}
          <div className="rounded-2xl bg-[#FFFDF7] border-2 border-dashed border-amber-300 p-4 min-h-[84px]">
            <div className="text-xs font-bold text-stone-500 mb-2">
              地磅上的货物（点击任意货物可卸下）：
            </div>
            <div className="flex flex-wrap gap-2">
              {loadedItems.map((it, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setLoadedItems((prev) => prev.filter((_, idx) => idx !== i))}
                  className="px-2.5 py-1 rounded-xl bg-amber-100 border border-amber-300 text-xs font-bold text-amber-900 hover:bg-rose-100 animate-pop"
                >
                  {it.icon} {it.weight}kg ×
                </button>
              ))}
              {loadedItems.length === 0 && (
                <span className="text-xs text-stone-400">点击上方货物装上地磅秤吧！</span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
