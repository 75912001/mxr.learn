import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import type { GuidedTask, LabPreset } from '../../types/curriculum';
import { LabModeHeader } from '../../components/labs/LabModeHeader';

interface MultByOneLabProps {
  guidedTasks: GuidedTask[];
  completedTaskIds: string[];
  onCompleteTask: (taskId: string) => void;
  externalPreset?: LabPreset | null;
}

export const MultByOneLab: React.FC<MultByOneLabProps> = ({
  guidedTasks,
  completedTaskIds,
  onCompleteTask,
  externalPreset,
}) => {
  const [mode, setMode] = useState<'guided' | 'free'>(externalPreset ? 'free' : 'guided');
  const [activeTaskIdx, setActiveTaskIdx] = useState(0);

  const initP =
    externalPreset?.unitId === 'u1-6-multi-by-one'
      ? externalPreset
      : guidedTasks[0]?.preset?.unitId === 'u1-6-multi-by-one'
        ? guidedTasks[0].preset
        : { unitId: 'u1-6-multi-by-one' as const, a: 148, b: 4 };

  const [a, setA] = useState(initP.a);
  const [b, setB] = useState(initP.b);
  const [step, setStep] = useState<0 | 1 | 2 | 3>(externalPreset ? 3 : 0);

  const onCompleteRef = useRef(onCompleteTask);
  onCompleteRef.current = onCompleteTask;

  useEffect(() => {
    if (externalPreset && externalPreset.unitId === 'u1-6-multi-by-one') {
      setMode('free');
      setA(externalPreset.a);
      setB(externalPreset.b);
      setStep(0);
    }
  }, [externalPreset]);

  useEffect(() => {
    if (mode !== 'guided') return;
    const t = guidedTasks[activeTaskIdx] ?? guidedTasks[0];
    if (t && t.preset.unitId === 'u1-6-multi-by-one') {
      setA(t.preset.a);
      setB(t.preset.b);
      setStep(0);
    }
  }, [mode, activeTaskIdx, guidedTasks]);

  const activeTask = guidedTasks[activeTaskIdx];
  useEffect(() => {
    if (mode !== 'guided' || !activeTask || completedTaskIds.includes(activeTask.id)) return;
    if (step === 3) onCompleteRef.current(activeTask.id);
  }, [mode, activeTask, completedTaskIds, step]);

  const h = Math.floor(a / 100);
  const t = Math.floor((a % 100) / 10);
  const o = a % 10;

  const pO = o * b;
  const c1 = Math.floor(pO / 10);
  const rO = pO % 10;

  const pT = t * b + c1;
  const c2 = Math.floor(pT / 10);
  const rT = pT % 10;

  const pH = h * b + c2;
  const total = a * b;

  const stepText =
    step === 0
      ? `准备计算 ${a} × ${b}：从个位开始，先用 ${b} 乘个位 ${o}！`
      : step === 1
        ? `第 1 步（个位）：${o} × ${b} = ${pO}，个位写 ${rO}${c1 > 0 ? `，向十位进 ${c1}！` : '。'}`
        : step === 2
          ? `第 2 步（十位）：先乘 ${t} × ${b} = ${t * b}${c1 > 0 ? `，再加上进位 ${c1} 得 ${pT}` : ''}，十位写 ${rT}${c2 > 0 ? `，向百位进 ${c2}！` : '。'}`
          : `第 3 步（百位）：${h} × ${b} = ${h * b}${c2 > 0 ? `，加上进位 ${c2} 得 ${pH}` : ''}！最终结果：${a} × ${b} = ${total}！`;

  return (
    <div className="space-y-5">
      <LabModeHeader
        mode={mode}
        onModeChange={setMode}
        guidedTasks={guidedTasks}
        activeTaskIdx={activeTaskIdx}
        onSelectTask={setActiveTaskIdx}
        completedTaskIds={completedTaskIds}
        narration={stepText}
      />

      {mode === 'free' && (
        <div className="paper-card rounded-2xl p-4 bg-sky-50/50 border-sky-200 flex flex-wrap items-center gap-3">
          <span className="text-sm font-bold text-sky-900">自定义算式：</span>
          <input
            type="number"
            min={12}
            max={999}
            value={a}
            onChange={(e) => {
              setA(Math.max(10, Math.min(999, Number(e.target.value) || 10)));
              setStep(0);
            }}
            className="w-24 px-3 py-1.5 rounded-xl border-2 border-sky-200 bg-white text-center font-black"
          />
          <span className="font-black text-xl text-sky-700">×</span>
          <input
            type="number"
            min={2}
            max={9}
            value={b}
            onChange={(e) => {
              setB(Math.max(2, Math.min(9, Number(e.target.value) || 2)));
              setStep(0);
            }}
            className="w-16 px-3 py-1.5 rounded-xl border-2 border-sky-200 bg-white text-center font-black"
          />
          <div className="flex flex-wrap gap-1.5 ml-auto">
            {[
              { l: '148×4 连续进位', a: 148, b: 4 },
              { l: '304×5 中间有0', a: 304, b: 5 },
              { l: '203×3 中间占0', a: 203, b: 3 },
              { l: '280×3 末尾有0', a: 280, b: 3 },
            ].map((ex) => (
              <button
                key={ex.l}
                type="button"
                onClick={() => {
                  setA(ex.a);
                  setB(ex.b);
                  setStep(0);
                }}
                className="px-2.5 py-1 rounded-lg bg-white border border-stone-200 text-xs font-bold text-stone-700"
              >
                {ex.l}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Place-value decomposition cards */}
        <div className="lg:col-span-7 paper-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 text-xs font-bold whitespace-nowrap">
              位值拆解算理图
            </span>
            <button
              type="button"
              onClick={() => setStep(0)}
              className="text-xs font-bold text-stone-500 hover:text-stone-800 inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" /> 重来
            </button>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div
              className={`rounded-2xl p-3.5 border-2 transition ${
                step >= 3 ? 'bg-amber-50 border-amber-400 animate-pop' : 'bg-stone-50 border-stone-200 opacity-60'
              }`}
            >
              <div className="text-xs font-bold text-amber-800">百位部分</div>
              <div className="text-lg font-black text-stone-800 mt-1">
                {h * 100} × {b}
              </div>
              <div className="text-2xl font-black text-amber-600 mt-1">
                {step >= 3 ? h * 100 * b : '?'}
              </div>
            </div>

            <div
              className={`rounded-2xl p-3.5 border-2 transition ${
                step >= 2 ? 'bg-sky-50 border-sky-400 animate-pop' : 'bg-stone-50 border-stone-200 opacity-60'
              }`}
            >
              <div className="text-xs font-bold text-sky-800">十位部分</div>
              <div className="text-lg font-black text-stone-800 mt-1">
                {t * 10} × {b}
              </div>
              <div className="text-2xl font-black text-sky-600 mt-1">
                {step >= 2 ? t * 10 * b : '?'}
              </div>
            </div>

            <div
              className={`rounded-2xl p-3.5 border-2 transition ${
                step >= 1 ? 'bg-emerald-50 border-emerald-400 animate-pop' : 'bg-stone-50 border-stone-200 opacity-60'
              }`}
            >
              <div className="text-xs font-bold text-emerald-800">个位部分</div>
              <div className="text-lg font-black text-stone-800 mt-1">
                {o} × {b}
              </div>
              <div className="text-2xl font-black text-emerald-600 mt-1">
                {step >= 1 ? o * b : '?'}
              </div>
            </div>
          </div>

          {step === 3 && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-center text-sm font-black text-emerald-900 animate-pop">
              三部分合起来：{h * 100 * b} + {t * 10 * b} + {o * b} = {total}！
            </div>
          )}

          <div className="rounded-2xl bg-amber-50/90 border border-amber-200 p-4 space-y-3">
            <p className="text-sm font-bold text-stone-800">💡 {stepText}</p>
            {step < 3 && (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(3, s + 1) as 0 | 1 | 2 | 3)}
                className="touch-btn px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-sm inline-flex items-center gap-1.5 shadow-sm animate-guide-pulse"
              >
                {step === 0 ? '第 1 步：先乘个位' : step === 1 ? '第 2 步：再乘十位（先乘后加进位）' : '第 3 步：最后乘百位揭晓答案'}
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Right: Synced Vertical Multiplication */}
        <div className="lg:col-span-5 paper-card rounded-2xl p-5 flex flex-col items-center justify-center">
          <div className="text-xs font-bold text-stone-500 mb-3">同步乘法竖式</div>
          <div className="font-mono text-4xl font-extrabold w-[220px] select-none">
            <div className="grid grid-cols-4 text-center text-xs font-sans font-bold mb-1">
              <span className="text-purple-500">千</span>
              <span className="text-amber-600">百</span>
              <span className="text-sky-600">十</span>
              <span className="text-emerald-600">个</span>
            </div>
            <div className="grid grid-cols-4 text-center">
              <span />
              <span className={step === 2 ? 'text-amber-600' : ''}>{h > 0 ? h : ''}</span>
              <span className={t === 0 ? 'text-rose-500' : ''}>{a >= 10 ? t : ''}</span>
              <span>{o}</span>
            </div>
            <div className="grid grid-cols-4 text-center mt-1 relative">
              <span className="text-amber-600 text-3xl">×</span>
              <span className="relative">
                {step >= 2 && c2 > 0 && (
                  <span className="text-sm font-black text-rose-500 animate-pop">{c2}</span>
                )}
              </span>
              <span className="relative">
                {step >= 1 && c1 > 0 && (
                  <span className="text-sm font-black text-rose-500 animate-pop">{c1}</span>
                )}
              </span>
              <span>{b}</span>
            </div>
            <div className="border-t-4 border-stone-800 my-2" />
            <div className="grid grid-cols-4 text-center font-black min-h-[44px]">
              <span className="text-purple-600">{step >= 3 && pH >= 10 ? Math.floor(pH / 10) : ''}</span>
              <span className="text-amber-600">{step >= 3 ? (total >= 100 ? pH % 10 : '') : ''}</span>
              <span className="text-sky-600">{step >= 2 ? rT : ''}</span>
              <span className="text-emerald-600">{step >= 1 ? rO : ''}</span>
            </div>
          </div>
          <p className="text-xs text-stone-500 mt-4 text-center">
            红色小数字 = 满几十向前一位进几，记住<strong>先乘、再加进位</strong>！
          </p>
        </div>
      </div>
    </div>
  );
};
