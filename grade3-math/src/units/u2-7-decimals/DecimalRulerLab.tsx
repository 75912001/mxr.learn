import React, { useEffect, useRef, useState } from 'react';
import { Play } from 'lucide-react';
import type { GuidedTask, LabPreset } from '../../types/curriculum';
import { LabModeHeader } from '../../components/labs/LabModeHeader';

interface DecimalRulerLabProps {
  guidedTasks: GuidedTask[];
  completedTaskIds: string[];
  onCompleteTask: (taskId: string) => void;
  externalPreset?: LabPreset | null;
}

export const DecimalRulerLab: React.FC<DecimalRulerLabProps> = ({
  guidedTasks,
  completedTaskIds,
  onCompleteTask,
  externalPreset,
}) => {
  const [mode, setMode] = useState<'guided' | 'free'>(externalPreset ? 'free' : 'guided');
  const [activeTaskIdx, setActiveTaskIdx] = useState(0);

  const initP =
    externalPreset?.unitId === 'u2-7-decimals'
      ? externalPreset
      : guidedTasks[0]?.preset?.unitId === 'u2-7-decimals'
        ? guidedTasks[0].preset
        : { unitId: 'u2-7-decimals' as const, mode: 'ruler' as const, valA: 0.3 };

  const [tab, setTab] = useState<'ruler' | 'compare' | 'calc'>(initP.mode);
  const [rulerTenths, setRulerTenths] = useState(Math.round((initP.valA ?? 0.3) * 10));
  const [cmpA, setCmpA] = useState(1.6);
  const [cmpB, setCmpB] = useState(1.45);
  const [cmpVerified, setCmpVerified] = useState(false);

  const [calcOp, setCalcOp] = useState<'+' | '-'>(initP.op ?? '-');
  const [calcA, setCalcA] = useState(initP.valA ?? 5);
  const [calcB, setCalcB] = useState(initP.valB ?? 2.3);
  const [calcShown, setCalcShown] = useState(Boolean(externalPreset));

  const onCompleteRef = useRef(onCompleteTask);
  onCompleteRef.current = onCompleteTask;

  useEffect(() => {
    if (externalPreset && externalPreset.unitId === 'u2-7-decimals') {
      setMode('free');
      setTab(externalPreset.mode);
      if (externalPreset.mode === 'ruler') setRulerTenths(Math.round(externalPreset.valA * 10));
      if (externalPreset.mode === 'compare') {
        setCmpA(externalPreset.valA);
        setCmpB(externalPreset.valB ?? 1.45);
        setCmpVerified(true);
      }
      if (externalPreset.mode === 'calc') {
        setCalcOp(externalPreset.op ?? '+');
        setCalcA(externalPreset.valA);
        setCalcB(externalPreset.valB ?? 1.4);
        setCalcShown(true);
      }
    }
  }, [externalPreset]);

  useEffect(() => {
    if (mode !== 'guided') return;
    const t = guidedTasks[activeTaskIdx] ?? guidedTasks[0];
    if (t && t.preset.unitId === 'u2-7-decimals') {
      setTab(t.preset.mode);
      setRulerTenths(t.preset.mode === 'ruler' ? 3 : 7);
      setCmpA(t.preset.valA);
      setCmpB(t.preset.valB ?? 1.45);
      setCmpVerified(false);
      setCalcOp(t.preset.op ?? '-');
      setCalcA(t.preset.valA);
      setCalcB(t.preset.valB ?? 2.3);
      setCalcShown(false);
    }
  }, [mode, activeTaskIdx, guidedTasks]);

  const activeTask = guidedTasks[activeTaskIdx];
  useEffect(() => {
    if (mode !== 'guided' || !activeTask || completedTaskIds.includes(activeTask.id)) return;
    if (activeTask.id === 'dec-task-1' && rulerTenths === 7) onCompleteRef.current(activeTask.id);
    if (activeTask.id === 'dec-cmp-1' && cmpVerified) onCompleteRef.current(activeTask.id);
    if (activeTask.id === 'dec-calc-1' && calcShown) onCompleteRef.current(activeTask.id);
  }, [mode, activeTask, completedTaskIds, rulerTenths, cmpVerified, calcShown]);

  const rulerVal = (rulerTenths / 10).toFixed(1);
  const calcRes =
    calcOp === '+'
      ? (Math.round(calcA * 10) + Math.round(calcB * 10)) / 10
      : (Math.round(calcA * 10) - Math.round(calcB * 10)) / 10;

  const narration =
    tab === 'ruler'
      ? `米尺指向 ${rulerVal} 米，也就是 ${rulerTenths} 分米，用钱表示就是 ${Math.floor(rulerTenths / 10)} 元 ${rulerTenths % 10} 角！`
      : tab === 'compare'
        ? `${cmpA} 元是 ${Math.floor(cmpA)} 元 ${Math.round((cmpA % 1) * 100)} 分，${cmpB} 元是 ${Math.floor(cmpB)} 元 ${Math.round((cmpB % 1) * 100)} 分，所以 ${cmpA} ${cmpA > cmpB ? '大于' : cmpA < cmpB ? '小于' : '等于'} ${cmpB}！`
        : `小数点上下对齐：${calcA.toFixed(1)} ${calcOp} ${calcB.toFixed(1)} = ${calcRes.toFixed(1)}！`;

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
          {[
            { id: 'ruler', label: '📏 米尺与元角分小数' },
            { id: 'compare', label: '⚖️ 数轴直观比大小' },
            { id: 'calc', label: '🔴 小数点对齐竖式加减' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as 'ruler' | 'compare' | 'calc')}
              className={`touch-btn px-4 py-2 rounded-xl text-sm font-bold border ${
                tab === t.id ? 'bg-sky-600 text-white border-sky-700' : 'bg-white text-stone-700 border-stone-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      {tab === 'ruler' && (
        <div className="paper-card rounded-2xl p-5 space-y-5">
          <div className="space-y-2">
            <div className="flex justify-between text-sm font-black text-stone-700">
              <span>拖动指针（0.1 米 = 1 分米 = 1/10 米）：</span>
              <span className="text-amber-600 text-xl">{rulerVal} 米</span>
            </div>
            <input
              type="range"
              min={1}
              max={20}
              value={rulerTenths}
              onChange={(e) => setRulerTenths(Number(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />
            <div className="w-full h-9 rounded-xl border-2 border-amber-400 bg-amber-50 overflow-hidden flex">
              {Array.from({ length: 20 }).map((_, i) => (
                <div
                  key={i}
                  onClick={() => setRulerTenths(i + 1)}
                  className={`flex-1 border-r border-amber-300/80 cursor-pointer flex items-center justify-center text-[10px] font-black transition ${
                    i < rulerTenths ? 'bg-amber-400 text-white' : 'text-amber-700/60 hover:bg-amber-100'
                  }`}
                >
                  {i === 9 ? '1.0' : i === 19 ? '2.0' : ''}
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4">
              <div className="text-xs font-bold text-amber-800">小数写法</div>
              <div className="text-3xl font-black text-amber-600 mt-1">{rulerVal}</div>
            </div>
            <div className="rounded-2xl bg-sky-50 border border-sky-200 p-4">
              <div className="text-xs font-bold text-sky-800">米 / 分米换算</div>
              <div className="text-xl font-black text-sky-800 mt-2">
                {rulerTenths < 10
                  ? `${rulerTenths} 分米 = ${rulerTenths}/10 米`
                  : `${Math.floor(rulerTenths / 10)} 米 ${rulerTenths % 10} 分米`}
              </div>
            </div>
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4">
              <div className="text-xs font-bold text-emerald-800">元 / 角翻译</div>
              <div className="text-xl font-black text-emerald-800 mt-2">
                {Math.floor(rulerTenths / 10)} 元 {rulerTenths % 10} 角
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'compare' && (
        <div className="paper-card rounded-2xl p-5 space-y-5">
          <div className="flex flex-wrap gap-2">
            {[
              { l: '⚠️ 经典陷阱：1.6 vs 1.45', a: 1.6, b: 1.45 },
              { l: '⚠️ 经典陷阱：0.8 vs 0.79', a: 0.8, b: 0.79 },
              { l: '1.25 vs 1.5', a: 1.25, b: 1.5 },
            ].map((ex) => (
              <button
                key={ex.l}
                type="button"
                onClick={() => {
                  setCmpA(ex.a);
                  setCmpB(ex.b);
                  setCmpVerified(true);
                }}
                className="touch-btn px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-xs font-extrabold text-amber-900"
              >
                {ex.l}
              </button>
            ))}
          </div>

          {/* Shared Number Line 0 to 2.0 */}
          <div className="rounded-2xl bg-[#FFFDF7] border-2 border-[#EAE2D3] p-5 space-y-4">
            <div className="relative h-16 flex items-center">
              <div className="w-full h-2 rounded-full bg-stone-200 relative">
                <div
                  className="absolute -top-7 -translate-x-1/2 flex flex-col items-center"
                  style={{ left: `${(cmpA / 2) * 100}%` }}
                >
                  <span className="px-2 py-0.5 rounded-lg bg-amber-500 text-white text-xs font-black">
                    {cmpA}
                  </span>
                  <span className="w-3 h-3 rounded-full bg-amber-500 mt-1" />
                </div>
                <div
                  className="absolute top-3 -translate-x-1/2 flex flex-col items-center"
                  style={{ left: `${(cmpB / 2) * 100}%` }}
                >
                  <span className="w-3 h-3 rounded-full bg-sky-600 mb-1" />
                  <span className="px-2 py-0.5 rounded-lg bg-sky-600 text-white text-xs font-black">
                    {cmpB}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex justify-between text-xs font-bold text-stone-400">
              <span>0</span>
              <span>0.5</span>
              <span>1.0</span>
              <span>1.5</span>
              <span>2.0</span>
            </div>

            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 text-center text-sm font-black text-emerald-900">
              元角分对比：{cmpA}元（{Math.floor(cmpA)}元{Math.floor((cmpA * 10) % 10)}角{Math.round((cmpA * 100) % 10)}分）{' '}
              <span className="text-xl text-rose-600 mx-1">
                {cmpA > cmpB ? '>' : cmpA < cmpB ? '<' : '='}
              </span>{' '}
              {cmpB}元（{Math.floor(cmpB)}元{Math.floor((cmpB * 10) % 10)}角{Math.round((cmpB * 100) % 10)}分）
            </div>
          </div>
        </div>
      )}

      {tab === 'calc' && (
        <div className="paper-card rounded-2xl p-5 space-y-5">
          <div className="flex flex-wrap items-center gap-2 bg-sky-50/70 p-3 rounded-xl border border-sky-200">
            {[
              { l: '⚠️ 5 - 2.3（整数补.0）', op: '-' as const, a: 5, b: 2.3 },
              { l: '⚠️ 5 + 1.4（防错位）', op: '+' as const, a: 5, b: 1.4 },
              { l: '3.8 + 2.6（进位）', op: '+' as const, a: 3.8, b: 2.6 },
              { l: '6.2 - 3.7（退位）', op: '-' as const, a: 6.2, b: 3.7 },
            ].map((ex) => (
              <button
                key={ex.l}
                type="button"
                onClick={() => {
                  setCalcOp(ex.op);
                  setCalcA(ex.a);
                  setCalcB(ex.b);
                  setCalcShown(false);
                }}
                className="px-3 py-1.5 rounded-lg bg-white border border-stone-200 text-xs font-bold text-stone-700"
              >
                {ex.l}
              </button>
            ))}
          </div>

          <div className="flex flex-col items-center space-y-4">
            <div className="font-mono text-4xl font-extrabold relative px-8 py-4 rounded-2xl bg-[#FFFDF7] border-2 border-[#EAE2D3]">
              {/* Vertical red laser aligning decimal point */}
              <div className="grid grid-cols-4 gap-1 text-center text-xs font-sans font-bold mb-2">
                <span />
                <span className="text-amber-700">元(个位)</span>
                <span className="text-rose-600">小数点</span>
                <span className="text-sky-700">角(十分位)</span>
              </div>
              <div className="grid grid-cols-4 gap-1 text-center">
                <span />
                <span>{Math.floor(calcA)}</span>
                <span className="text-rose-600 bg-rose-100 rounded">.</span>
                <span className={Number.isInteger(calcA) ? 'text-rose-500' : ''}>
                  {Math.round((calcA * 10) % 10)}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1 text-center mt-1">
                <span className="text-amber-600">{calcOp}</span>
                <span>{Math.floor(calcB)}</span>
                <span className="text-rose-600 bg-rose-100 rounded">.</span>
                <span>{Math.round((calcB * 10) % 10)}</span>
              </div>
              <div className="border-t-4 border-stone-800 my-2" />
              <div className="grid grid-cols-4 gap-1 text-center text-emerald-700 min-h-[42px]">
                <span />
                <span>{calcShown ? Math.floor(calcRes) : '?'}</span>
                <span className="text-rose-600 bg-rose-100 rounded">{calcShown ? '.' : ''}</span>
                <span>{calcShown ? Math.round((calcRes * 10) % 10) : '?'}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setCalcShown(true)}
              className="touch-btn px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-sm inline-flex items-center gap-2 shadow-sm animate-guide-pulse"
            >
              <Play className="w-4 h-4 fill-current" />
              演示小数点对齐计算！
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
