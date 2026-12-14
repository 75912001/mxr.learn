import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import type { GuidedTask, LabPreset } from '../../types/curriculum';
import { LabModeHeader } from '../../components/labs/LabModeHeader';

interface DivisionVerticalLabProps {
  guidedTasks: GuidedTask[];
  completedTaskIds: string[];
  onCompleteTask: (taskId: string) => void;
  externalPreset?: LabPreset | null;
}

interface DivStepInfo {
  placeName: string;
  workingVal: number;
  qDigit: number;
  product: number;
  rem: number;
  isZeroPlaceholder: boolean;
  narration: string;
}

function buildDivisionSteps(dividend: number, divisor: number): DivStepInfo[] {
  const digits = String(dividend).split('').map(Number);
  const placeNames = digits.length === 3 ? ['百位', '十位', '个位'] : ['十位', '个位'];
  const steps: DivStepInfo[] = [];
  let rem = 0;
  let started = false;

  for (let i = 0; i < digits.length; i++) {
    const workingVal = rem * 10 + digits[i];
    const qDigit = Math.floor(workingVal / divisor);
    const product = qDigit * divisor;
    const nextRem = workingVal - product;
    const isZeroPlaceholder = started && qDigit === 0;
    if (qDigit > 0) started = true;

    const narration =
      !started && qDigit === 0
        ? `${placeNames[i]}是 ${workingVal}，比除数 ${divisor} 小，不够商 1，留下来和下一位合在一起分！`
        : isZeroPlaceholder
          ? `⚠️ 重点！${placeNames[i]}落下后是 ${workingVal}，不够商 1，必须在商的${placeNames[i]}写「0」占位！`
          : `${placeNames[i]}用 ${workingVal} ÷ ${divisor}，商 ${qDigit}（${qDigit}×${divisor}=${product}），余 ${nextRem}。`;

    steps.push({
      placeName: placeNames[i],
      workingVal,
      qDigit,
      product,
      rem: nextRem,
      isZeroPlaceholder,
      narration,
    });
    rem = nextRem;
  }
  return steps;
}

export const DivisionVerticalLab: React.FC<DivisionVerticalLabProps> = ({
  guidedTasks,
  completedTaskIds,
  onCompleteTask,
  externalPreset,
}) => {
  const [mode, setMode] = useState<'guided' | 'free'>(externalPreset ? 'free' : 'guided');
  const [activeTaskIdx, setActiveTaskIdx] = useState(0);

  const initP =
    externalPreset?.unitId === 'u2-2-division'
      ? externalPreset
      : guidedTasks[0]?.preset?.unitId === 'u2-2-division'
        ? guidedTasks[0].preset
        : { unitId: 'u2-2-division' as const, dividend: 618, divisor: 3 };

  const [dividend, setDividend] = useState(initP.dividend);
  const [divisor, setDivisor] = useState(initP.divisor);
  const [stepIdx, setStepIdx] = useState(externalPreset ? 3 : 0);

  const onCompleteRef = useRef(onCompleteTask);
  onCompleteRef.current = onCompleteTask;

  const steps = buildDivisionSteps(dividend, divisor);

  useEffect(() => {
    if (externalPreset && externalPreset.unitId === 'u2-2-division') {
      setMode('free');
      setDividend(externalPreset.dividend);
      setDivisor(externalPreset.divisor);
      setStepIdx(0);
    }
  }, [externalPreset]);

  useEffect(() => {
    if (mode !== 'guided') return;
    const t = guidedTasks[activeTaskIdx] ?? guidedTasks[0];
    if (t && t.preset.unitId === 'u2-2-division') {
      setDividend(t.preset.dividend);
      setDivisor(t.preset.divisor);
      setStepIdx(0);
    }
  }, [mode, activeTaskIdx, guidedTasks]);

  const activeTask = guidedTasks[activeTaskIdx];
  useEffect(() => {
    if (mode !== 'guided' || !activeTask || completedTaskIds.includes(activeTask.id)) return;
    if (stepIdx >= steps.length) onCompleteRef.current(activeTask.id);
  }, [mode, activeTask, completedTaskIds, stepIdx, steps.length]);

  const quotient = Math.floor(dividend / divisor);
  const remainder = dividend % divisor;
  const done = stepIdx >= steps.length;
  const curStep = steps[Math.min(stepIdx, steps.length - 1)];

  const narration = done
    ? `除完啦！${dividend} ÷ ${divisor} = ${quotient}${remainder > 0 ? ` 余 ${remainder}` : ''}。验算：${quotient} × ${divisor}${remainder > 0 ? ` + ${remainder}` : ''} = ${dividend}！`
    : stepIdx === 0
      ? `准备计算 ${dividend} ÷ ${divisor}：先看最高位，一步步平均分！`
      : curStep.narration;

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
          <span className="text-sm font-bold text-sky-900">自定义除法：</span>
          <input
            type="number"
            min={12}
            max={999}
            value={dividend}
            onChange={(e) => {
              setDividend(Math.max(10, Math.min(999, Number(e.target.value) || 10)));
              setStepIdx(0);
            }}
            className="w-24 px-3 py-1.5 rounded-xl border-2 border-sky-200 bg-white text-center font-black"
          />
          <span className="font-black text-xl text-sky-700">÷</span>
          <input
            type="number"
            min={2}
            max={9}
            value={divisor}
            onChange={(e) => {
              setDivisor(Math.max(2, Math.min(9, Number(e.target.value) || 2)));
              setStepIdx(0);
            }}
            className="w-16 px-3 py-1.5 rounded-xl border-2 border-sky-200 bg-white text-center font-black"
          />
          <div className="flex flex-wrap gap-1.5 ml-auto">
            {[
              { l: '618÷3 商中间有0', a: 618, b: 3 },
              { l: '408÷4 中间0', a: 408, b: 4 },
              { l: '256÷4 首位不够除', a: 256, b: 4 },
              { l: '75÷4 有余数', a: 75, b: 4 },
            ].map((ex) => (
              <button
                key={ex.l}
                type="button"
                onClick={() => {
                  setDividend(ex.a);
                  setDivisor(ex.b);
                  setStepIdx(0);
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
        {/* Left: Step cards & Zero-placeholder alert */}
        <div className="lg:col-span-7 paper-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 text-xs font-bold whitespace-nowrap">
              分步平均分算理板
            </span>
            <button
              type="button"
              onClick={() => setStepIdx(0)}
              className="text-xs font-bold text-stone-500 hover:text-stone-800 inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" /> 重新演示
            </button>
          </div>

          <div className="space-y-2.5">
            {steps.map((s, idx) => {
              const revealed = stepIdx > idx;
              return (
                <div
                  key={idx}
                  className={`rounded-2xl p-3.5 border-2 transition ${
                    !revealed
                      ? 'bg-stone-50 border-stone-200 opacity-45'
                      : s.isZeroPlaceholder
                        ? 'bg-rose-50 border-rose-400 animate-pop'
                        : 'bg-sky-50/70 border-sky-300 animate-pop'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-extrabold">
                    <span className={s.isZeroPlaceholder ? 'text-rose-700' : 'text-sky-900'}>
                      第 {idx + 1} 步：{s.placeName}
                    </span>
                    {revealed && (
                      <span className="px-2 py-0.5 rounded-full bg-white border text-stone-700">
                        商位写：{s.qDigit === 0 && !s.isZeroPlaceholder ? '空（合到下一位）' : s.qDigit}
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-bold text-stone-700 mt-1">
                    {revealed ? s.narration : '点击下方按钮展开这一步...'}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
            {!done ? (
              <button
                type="button"
                onClick={() => setStepIdx((i) => i + 1)}
                className="touch-btn px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-sm inline-flex items-center gap-2 shadow-sm animate-guide-pulse"
              >
                演示第 {stepIdx + 1} 步（{steps[stepIdx].placeName}）
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <div className="w-full rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 text-sm font-black text-emerald-900 animate-pop">
                ✓ 验算公式：{quotient} × {divisor}
                {remainder > 0 ? ` + ${remainder}` : ''} = {dividend}（余数 {remainder} &lt; 除数 {divisor}，完全正确！）
              </div>
            )}
          </div>
        </div>

        {/* Right: Synced Standard Chinese Long Division */}
        <div className="lg:col-span-5 paper-card rounded-2xl p-5 flex flex-col items-center justify-center">
          <div className="text-xs font-bold text-stone-500 mb-3">同步长除法竖式</div>
          <div className="font-mono text-3xl font-extrabold select-none">
            {/* Quotient row */}
            <div className="flex justify-end gap-3 pr-2 mb-1 min-h-[38px]">
              {steps.map((s, idx) => {
                const show = stepIdx > idx;
                const hideLeadingZero = idx === 0 && s.qDigit === 0 && !s.isZeroPlaceholder;
                return (
                  <span
                    key={idx}
                    className={`w-7 text-center ${
                      s.isZeroPlaceholder
                        ? 'text-rose-600 bg-rose-100 rounded-lg'
                        : 'text-emerald-600'
                    }`}
                  >
                    {show && !hideLeadingZero ? s.qDigit : ''}
                  </span>
                );
              })}
            </div>

            {/* Bracket + Dividend */}
            <div className="flex items-center">
              <span className="text-sky-700 pr-2">{divisor}</span>
              <div className="border-t-4 border-l-4 border-stone-800 rounded-tl-xl px-3 py-1 flex gap-3 tracking-widest">
                {String(dividend)
                  .split('')
                  .map((ch, idx) => (
                    <span key={idx} className="w-7 text-center text-stone-800">
                      {ch}
                    </span>
                  ))}
              </div>
            </div>

            {/* Step-by-step remainders summary */}
            <div className="mt-4 pl-10 text-base font-bold text-stone-600 space-y-1">
              {steps.map(
                (s, idx) =>
                  stepIdx > idx &&
                  (s.qDigit > 0 || s.isZeroPlaceholder) && (
                    <div key={idx} className="animate-pop">
                      {s.placeName}：{s.workingVal} − {s.product} ={' '}
                      <span className="text-amber-700">{s.rem}</span>
                    </div>
                  )
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
