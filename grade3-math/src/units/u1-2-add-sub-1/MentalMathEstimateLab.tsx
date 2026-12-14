import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Play } from 'lucide-react';
import type { GuidedTask, LabPreset } from '../../types/curriculum';
import { LabModeHeader } from '../../components/labs/LabModeHeader';

interface MentalMathEstimateLabProps {
  guidedTasks: GuidedTask[];
  completedTaskIds: string[];
  onCompleteTask: (taskId: string) => void;
  externalPreset?: LabPreset | null;
}

export const MentalMathEstimateLab: React.FC<MentalMathEstimateLabProps> = ({
  guidedTasks,
  completedTaskIds,
  onCompleteTask,
  externalPreset,
}) => {
  const [mode, setMode] = useState<'guided' | 'free'>(externalPreset ? 'free' : 'guided');
  const [activeTaskIdx, setActiveTaskIdx] = useState(0);

  const initP =
    externalPreset?.unitId === 'u1-2-add-sub-1'
      ? externalPreset
      : guidedTasks[0]?.preset?.unitId === 'u1-2-add-sub-1'
        ? guidedTasks[0].preset
        : { unitId: 'u1-2-add-sub-1' as const, mode: 'mental' as const, op: '+' as const, a: 35, b: 48 };

  const [tab, setTab] = useState<'mental' | 'estimate'>(initP.mode);
  const [op, setOp] = useState<'+' | '-'>(initP.op);
  const [a, setA] = useState(initP.a);
  const [b, setB] = useState(initP.b);
  const [budget, setBudget] = useState(initP.budget ?? 441);
  const [stepRevealed, setStepRevealed] = useState(0);
  const [estStrategy, setEstStrategy] = useState<'down' | 'up'>('down');
  const [estRevealed, setEstRevealed] = useState(false);

  const onCompleteRef = useRef(onCompleteTask);
  onCompleteRef.current = onCompleteTask;

  useEffect(() => {
    if (externalPreset && externalPreset.unitId === 'u1-2-add-sub-1') {
      setMode('free');
      setTab(externalPreset.mode);
      setOp(externalPreset.op);
      setA(externalPreset.a);
      setB(externalPreset.b);
      setBudget(externalPreset.budget ?? 500);
      setStepRevealed(2);
      setEstRevealed(true);
    }
  }, [externalPreset]);

  useEffect(() => {
    if (mode !== 'guided') return;
    const t = guidedTasks[activeTaskIdx] ?? guidedTasks[0];
    if (t && t.preset.unitId === 'u1-2-add-sub-1') {
      setTab(t.preset.mode);
      setOp(t.preset.op);
      setA(t.preset.a);
      setB(t.preset.b);
      setBudget(t.preset.budget ?? 441);
      setStepRevealed(0);
      setEstRevealed(false);
    }
  }, [mode, activeTaskIdx, guidedTasks]);

  const activeTask = guidedTasks[activeTaskIdx];
  useEffect(() => {
    if (mode !== 'guided' || !activeTask || completedTaskIds.includes(activeTask.id)) return;
    if (tab === 'mental' && stepRevealed >= 2) onCompleteRef.current(activeTask.id);
    if (tab === 'estimate' && estRevealed) onCompleteRef.current(activeTask.id);
  }, [mode, activeTask, completedTaskIds, tab, stepRevealed, estRevealed]);

  // Split logic for 2-digit OR hundreds-tens (multiples of 10)
  const isHundredsTens = a >= 100 && a % 10 === 0 && b % 10 === 0;
  const bigPart = isHundredsTens ? Math.floor(b / 100) * 100 : Math.floor(b / 10) * 10;
  const smallPart = b - bigPart;
  const midVal = op === '+' ? a + bigPart : a - bigPart;
  const finalVal = op === '+' ? a + b : a - b;

  // Estimation logic
  const roundDown10 = (n: number) => Math.floor(n / 10) * 10;
  const roundUp10 = (n: number) => Math.ceil(n / 10) * 10;
  const estA = estStrategy === 'down' ? roundDown10(a) : roundUp10(a);
  const estB = estStrategy === 'down' ? roundDown10(b) : roundUp10(b);
  const estSum = estA + estB;
  const exactSum = a + b;

  const narration =
    tab === 'mental'
      ? `口算 ${a} ${op} ${b}：把 ${b} 拆成 ${bigPart} 和 ${smallPart}，第一步 ${a} ${op} ${bigPart} = ${midVal}，第二步 ${midVal} ${op} ${smallPart} = ${finalVal}！`
      : `把 ${a} 和 ${b} 都往${estStrategy === 'down' ? '小' : '大'}估成 ${estA} 和 ${estB}，估算是 ${estSum}，和目标 ${budget} 对比！`;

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
            onClick={() => setTab('mental')}
            className={`touch-btn px-4 py-2 rounded-xl text-sm font-bold border ${
              tab === 'mental' ? 'bg-sky-600 text-white border-sky-700' : 'bg-white text-stone-700 border-stone-200'
            }`}
          >
            🧩 两步拆数口算板
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('estimate');
              if (a < 100) {
                setA(223);
                setB(234);
                setBudget(441);
              }
            }}
            className={`touch-btn px-4 py-2 rounded-xl text-sm font-bold border ${
              tab === 'estimate' ? 'bg-sky-600 text-white border-sky-700' : 'bg-white text-stone-700 border-stone-200'
            }`}
          >
            ⚖️ 估大估小数轴天平
          </button>
        </div>
      )}

      {tab === 'mental' ? (
        <div className="paper-card rounded-2xl p-5 space-y-5">
          {mode === 'free' && (
            <div className="flex flex-wrap items-center gap-2.5 bg-sky-50/70 p-3.5 rounded-xl border border-sky-200">
              <input
                type="number"
                value={a}
                onChange={(e) => {
                  setA(Math.max(10, Math.min(990, Number(e.target.value) || 10)));
                  setStepRevealed(0);
                }}
                className="w-20 px-2 py-1.5 rounded-xl border bg-white text-center font-black"
              />
              <button
                type="button"
                onClick={() => {
                  setOp(op === '+' ? '-' : '+');
                  setStepRevealed(0);
                }}
                className="px-3 py-1.5 rounded-xl bg-sky-600 text-white font-black"
              >
                {op}
              </button>
              <input
                type="number"
                value={b}
                onChange={(e) => {
                  const nv = Math.max(11, Math.min(op === '-' ? a : 990, Number(e.target.value) || 11));
                  setB(nv);
                  setStepRevealed(0);
                }}
                className="w-20 px-2 py-1.5 rounded-xl border bg-white text-center font-black"
              />
              <div className="flex flex-wrap gap-1.5 ml-auto">
                {[
                  { label: '35+48', op: '+' as const, a: 35, b: 48 },
                  { label: '72-38', op: '-' as const, a: 72, b: 38 },
                  { label: '380+250', op: '+' as const, a: 380, b: 250 },
                  { label: '620-370', op: '-' as const, a: 620, b: 370 },
                ].map((ex) => (
                  <button
                    key={ex.label}
                    type="button"
                    onClick={() => {
                      setOp(ex.op);
                      setA(ex.a);
                      setB(ex.b);
                      setStepRevealed(0);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-white border border-stone-200 text-xs font-bold text-stone-700"
                  >
                    {ex.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Visual Decomposition Diagram */}
          <div className="rounded-2xl bg-[#FFFDF7] border-2 border-[#EAE2D3] p-6 space-y-5 text-center">
            <div className="text-3xl md:text-4xl font-black text-stone-800">
              {a} <span className="text-amber-600">{op}</span>{' '}
              <span className="px-3 py-1 rounded-xl bg-sky-100 text-sky-800">{b}</span>
            </div>

            <div className="flex justify-center items-center gap-4 text-sm font-black">
              <span className="text-stone-500">把 {b} 拆成：</span>
              <span className="px-3.5 py-1.5 rounded-xl bg-sky-500 text-white">{bigPart}</span>
              <span className="text-stone-400">和</span>
              <span className="px-3.5 py-1.5 rounded-xl bg-emerald-500 text-white">{smallPart}</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto">
              <div
                className={`rounded-2xl p-4 border-2 transition ${
                  stepRevealed >= 1
                    ? 'bg-sky-50 border-sky-400 animate-pop'
                    : 'bg-stone-50 border-dashed border-stone-300 opacity-50'
                }`}
              >
                <div className="text-xs font-bold text-sky-800 mb-1">第 1 步：先{op === '+' ? '加' : '减'}整{isHundredsTens ? '百' : '十'}</div>
                <div className="text-2xl font-black text-stone-800">
                  {a} {op} {bigPart} ={' '}
                  <span className="text-sky-600">{stepRevealed >= 1 ? midVal : '?'}</span>
                </div>
              </div>

              <div
                className={`rounded-2xl p-4 border-2 transition ${
                  stepRevealed >= 2
                    ? 'bg-emerald-50 border-emerald-400 animate-pop'
                    : 'bg-stone-50 border-dashed border-stone-300 opacity-50'
                }`}
              >
                <div className="text-xs font-bold text-emerald-800 mb-1">第 2 步：再{op === '+' ? '加' : '减'}剩下的</div>
                <div className="text-2xl font-black text-stone-800">
                  {stepRevealed >= 1 ? midVal : '?'} {op} {smallPart} ={' '}
                  <span className="text-emerald-600">{stepRevealed >= 2 ? finalVal : '?'}</span>
                </div>
              </div>
            </div>

            {stepRevealed < 2 ? (
              <button
                type="button"
                onClick={() => setStepRevealed((s) => s + 1)}
                className="touch-btn px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-black text-sm inline-flex items-center gap-2 shadow-sm animate-guide-pulse"
              >
                {stepRevealed === 0 ? '演示第 1 步（先算整十/整百）' : '演示第 2 步（得出答案）'}
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-100 text-emerald-900 font-black text-sm">
                ✓ 口算完成：{a} {op} {b} = {finalVal}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="paper-card rounded-2xl p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-amber-50/70 p-4 rounded-xl border border-amber-200">
            <div className="text-sm font-black text-stone-800">
              问题：{a} + {b} 与目标 <span className="text-rose-600">{budget}</span> 相比，够不够？
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setEstStrategy('down');
                  setEstRevealed(true);
                }}
                className={`touch-btn px-3.5 py-2 rounded-xl text-xs font-extrabold border ${
                  estStrategy === 'down' && estRevealed
                    ? 'bg-rose-600 text-white border-rose-700'
                    : 'bg-white text-stone-700 border-stone-200'
                }`}
              >
                往小估（证“不够”）
              </button>
              <button
                type="button"
                onClick={() => {
                  setEstStrategy('up');
                  setEstRevealed(true);
                }}
                className={`touch-btn px-3.5 py-2 rounded-xl text-xs font-extrabold border ${
                  estStrategy === 'up' && estRevealed
                    ? 'bg-emerald-600 text-white border-emerald-700'
                    : 'bg-white text-stone-700 border-stone-200'
                }`}
              >
                往大估（证“够”）
              </button>
            </div>
          </div>

          {!estRevealed ? (
            <div className="text-center py-6">
              <button
                type="button"
                onClick={() => setEstRevealed(true)}
                className="touch-btn px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-black text-sm inline-flex items-center gap-2"
              >
                <Play className="w-4 h-4 fill-current" /> 开始估算验证
              </button>
            </div>
          ) : (
            <div className="rounded-2xl bg-[#FFFDF7] border-2 border-[#EAE2D3] p-5 space-y-3 text-center animate-pop">
              <div className="text-base font-bold text-stone-700">
                把 {a} 估成 <strong className="text-sky-700">{estA}</strong>，把 {b} 估成{' '}
                <strong className="text-sky-700">{estB}</strong>
              </div>
              <div className="text-2xl font-black text-stone-800">
                {estA} + {estB} = <span className="text-amber-600">{estSum}</span>{' '}
                {estSum > budget ? '>' : estSum < budget ? '<' : '='}{' '}
                <span className="text-rose-600">{budget}</span>
              </div>
              <p className="text-sm font-extrabold text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-xl p-3">
                {estStrategy === 'down' && estSum > budget
                  ? `✓ 判定成功！两个数都往小估已经达到 ${estSum} > ${budget}，实际和（${exactSum}）一定更大，所以肯定不够！`
                  : estStrategy === 'up' && estSum <= budget
                    ? `✓ 判定成功！两个数都往大估也才 ${estSum} ≤ ${budget}，实际和（${exactSum}）更小，所以肯定够！`
                    : `💡 这种估法暂时不能直接下结论，试试切换另一边（实际精准和是 ${exactSum}，${exactSum <= budget ? '够' : '不够'}）！`}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
