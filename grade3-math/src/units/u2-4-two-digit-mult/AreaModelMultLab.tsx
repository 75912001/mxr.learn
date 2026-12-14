import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import type { GuidedTask, LabPreset } from '../../types/curriculum';
import { LabModeHeader } from '../../components/labs/LabModeHeader';

interface AreaModelMultLabProps {
  guidedTasks: GuidedTask[];
  completedTaskIds: string[];
  onCompleteTask: (taskId: string) => void;
  externalPreset?: LabPreset | null;
}

export const AreaModelMultLab: React.FC<AreaModelMultLabProps> = ({
  guidedTasks,
  completedTaskIds,
  onCompleteTask,
  externalPreset,
}) => {
  const [mode, setMode] = useState<'guided' | 'free'>(externalPreset ? 'free' : 'guided');
  const [activeTaskIdx, setActiveTaskIdx] = useState(0);

  const initP =
    externalPreset?.unitId === 'u2-4-two-digit-mult'
      ? externalPreset
      : guidedTasks[0]?.preset?.unitId === 'u2-4-two-digit-mult'
        ? guidedTasks[0].preset
        : { unitId: 'u2-4-two-digit-mult' as const, a: 14, b: 12 };

  const [a, setA] = useState(initP.a);
  const [b, setB] = useState(initP.b);
  const [step, setStep] = useState<0 | 1 | 2 | 3>(externalPreset ? 3 : 0);

  const onCompleteRef = useRef(onCompleteTask);
  onCompleteRef.current = onCompleteTask;

  useEffect(() => {
    if (externalPreset && externalPreset.unitId === 'u2-4-two-digit-mult') {
      setMode('free');
      setA(externalPreset.a);
      setB(externalPreset.b);
      setStep(0);
    }
  }, [externalPreset]);

  useEffect(() => {
    if (mode !== 'guided') return;
    const t = guidedTasks[activeTaskIdx] ?? guidedTasks[0];
    if (t && t.preset.unitId === 'u2-4-two-digit-mult') {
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

  const aT = Math.floor(a / 10) * 10;
  const aO = a % 10;
  const bT = Math.floor(b / 10) * 10;
  const bO = b % 10;

  const layer1 = a * bO;
  const layer2 = a * bT;
  const total = a * b;

  const narration =
    step === 0
      ? `准备拆解 ${a} × ${b}：把 ${a} 拆成 ${aT}+${aO}，把 ${b} 拆成 ${bT}+${bO}！`
      : step === 1
        ? `第一层（绿色）：用 ${a} × 个位 ${bO} = ${layer1}！`
        : step === 2
          ? `第二层（蓝色）：用 ${a} × 十位 ${bT} = ${layer2}！看，个位藏着一个隐形 0，所以竖式里 ${a * (bT / 10)} 必须左移一位对准十位！`
          : `第三步：两层相加 ${layer1} + ${layer2} = ${total}！四块彩色面积加起来也正好是 ${total}！`;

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
        <div className="paper-card rounded-2xl p-4 bg-sky-50/50 border-sky-200 flex flex-wrap items-center gap-3">
          <span className="text-sm font-bold text-sky-900">自定义两位数乘法：</span>
          <input
            type="number"
            min={10}
            max={99}
            value={a}
            onChange={(e) => {
              setA(Math.max(10, Math.min(99, Number(e.target.value) || 10)));
              setStep(0);
            }}
            className="w-20 px-2 py-1.5 rounded-xl border-2 border-sky-200 bg-white text-center font-black"
          />
          <span className="font-black text-xl text-sky-700">×</span>
          <input
            type="number"
            min={10}
            max={99}
            value={b}
            onChange={(e) => {
              setB(Math.max(10, Math.min(99, Number(e.target.value) || 10)));
              setStep(0);
            }}
            className="w-20 px-2 py-1.5 rounded-xl border-2 border-sky-200 bg-white text-center font-black"
          />
          <div className="flex flex-wrap gap-1.5 ml-auto">
            {[
              { l: '14×12 经典入门', a: 14, b: 12 },
              { l: '26×34 进位', a: 26, b: 34 },
              { l: '48×37 连续进位', a: 48, b: 37 },
              { l: '50×40 末尾0', a: 50, b: 40 },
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
        {/* Left: 4-Color Area Decomposition Model */}
        <div className="lg:col-span-7 paper-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 text-xs font-bold whitespace-nowrap">
              四色面积拆解模型（{a} × {b}）
            </span>
            <button
              type="button"
              onClick={() => setStep(0)}
              className="text-xs font-bold text-stone-500 hover:text-stone-800 inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" /> 重新演示
            </button>
          </div>

          <div className="max-w-md mx-auto">
            {/* Top column labels (aT | aO) */}
            <div className="grid grid-cols-12 text-center text-xs font-black mb-1">
              <div className="col-span-2" />
              <div className="col-span-6 text-amber-700">{aT}（整十）</div>
              <div className="col-span-4 text-emerald-700">+ {aO}（个位）</div>
            </div>

            {/* Row 1: bT (Blue layer = vertical 2nd row!) */}
            <div className="grid grid-cols-12 gap-1.5 items-stretch mb-1.5">
              <div className="col-span-2 flex items-center justify-end pr-2 text-xs font-black text-sky-700">
                {bT}
              </div>
              <div
                className={`col-span-6 rounded-xl p-4 border-2 text-center transition ${
                  step >= 2 ? 'bg-sky-100 border-sky-500 animate-pop' : 'bg-stone-50 border-stone-200 opacity-50'
                }`}
              >
                <div className="text-xs font-bold text-sky-800">{aT} × {bT}</div>
                <div className="text-2xl font-black text-sky-900">{step >= 2 ? aT * bT : '?'}</div>
              </div>
              <div
                className={`col-span-4 rounded-xl p-4 border-2 text-center transition ${
                  step >= 2 ? 'bg-sky-50 border-sky-400 animate-pop' : 'bg-stone-50 border-stone-200 opacity-50'
                }`}
              >
                <div className="text-xs font-bold text-sky-800">{aO} × {bT}</div>
                <div className="text-2xl font-black text-sky-900">{step >= 2 ? aO * bT : '?'}</div>
              </div>
            </div>

            {/* Row 2: bO (Green layer = vertical 1st row!) */}
            <div className="grid grid-cols-12 gap-1.5 items-stretch">
              <div className="col-span-2 flex items-center justify-end pr-2 text-xs font-black text-emerald-700">
                + {bO}
              </div>
              <div
                className={`col-span-6 rounded-xl p-3 border-2 text-center transition ${
                  step >= 1 ? 'bg-emerald-100 border-emerald-500 animate-pop' : 'bg-stone-50 border-stone-200 opacity-50'
                }`}
              >
                <div className="text-xs font-bold text-emerald-800">{aT} × {bO}</div>
                <div className="text-xl font-black text-emerald-900">{step >= 1 ? aT * bO : '?'}</div>
              </div>
              <div
                className={`col-span-4 rounded-xl p-3 border-2 text-center transition ${
                  step >= 1 ? 'bg-emerald-50 border-emerald-400 animate-pop' : 'bg-stone-50 border-stone-200 opacity-50'
                }`}
              >
                <div className="text-xs font-bold text-emerald-800">{aO} × {bO}</div>
                <div className="text-xl font-black text-emerald-900">{step >= 1 ? aO * bO : '?'}</div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-amber-50/90 border border-amber-200 p-4 space-y-3">
            <p className="text-sm font-bold text-stone-800">💡 {narration}</p>
            {step < 3 && (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(3, s + 1) as 0 | 1 | 2 | 3)}
                className="touch-btn px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-sm inline-flex items-center gap-1.5 shadow-sm animate-guide-pulse"
              >
                {step === 0
                  ? `第 1 层：算 ${a} × ${bO}（绿色区）`
                  : step === 1
                    ? `第 2 层：算 ${a} × ${bT}（蓝色区，看为何左移！）`
                    : '第 3 步：把两层加起来得总积'}
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Right: Synced 2-Digit Vertical Multiplication */}
        <div className="lg:col-span-5 paper-card rounded-2xl p-5 flex flex-col items-center justify-center">
          <div className="text-xs font-bold text-stone-500 mb-3">同步两位数乘法竖式</div>
          <div className="font-mono text-3xl font-extrabold w-[240px] select-none space-y-1">
            <div className="text-right pr-3">{a}</div>
            <div className="flex justify-between pr-3">
              <span className="text-amber-600">×</span>
              <span>{b}</span>
            </div>
            <div className="border-t-4 border-stone-800 my-1.5" />

            {/* Layer 1 */}
            <div className="flex items-center justify-between text-emerald-700 min-h-[36px]">
              <span className="text-[11px] font-sans font-bold text-emerald-700">
                {step >= 1 ? `${a}×${bO}` : ''}
              </span>
              <span className="pr-3 animate-pop">{step >= 1 ? layer1 : ''}</span>
            </div>

            {/* Layer 2 with faded ghost zero */}
            <div className="flex items-center justify-between text-sky-700 min-h-[36px]">
              <span className="text-[11px] font-sans font-bold text-sky-700">
                {step >= 2 ? `${a}×${bT}` : ''}
              </span>
              <span className="pr-3 animate-pop">
                {step >= 2 ? (
                  <>
                    {a * (bT / 10)}
                    <span className="text-rose-400/70 underline decoration-dashed" title="隐形0占位">
                      0
                    </span>
                  </>
                ) : (
                  ''
                )}
              </span>
            </div>

            <div className="border-t-4 border-stone-800 my-1.5" />
            <div className="text-right pr-3 text-amber-700 font-black text-4xl min-h-[42px]">
              {step >= 3 ? total : ''}
            </div>
          </div>
          <p className="text-xs text-stone-500 mt-3 text-center">
            虚线 <strong className="text-rose-500">0</strong> 代表十位乘法自带的隐形 0，所以第二层必须左移对准十位！
          </p>
        </div>
      </div>
    </div>
  );
};
