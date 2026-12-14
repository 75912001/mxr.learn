import React, { useEffect, useRef, useState } from 'react';
import { CircleDot } from 'lucide-react';
import type { GuidedTask, LabPreset } from '../../types/curriculum';
import { LabModeHeader } from '../../components/labs/LabModeHeader';

interface MultiplesBarLabProps {
  guidedTasks: GuidedTask[];
  completedTaskIds: string[];
  onCompleteTask: (taskId: string) => void;
  externalPreset?: LabPreset | null;
}

export const MultiplesBarLab: React.FC<MultiplesBarLabProps> = ({
  guidedTasks,
  completedTaskIds,
  onCompleteTask,
  externalPreset,
}) => {
  const [mode, setMode] = useState<'guided' | 'free'>(externalPreset ? 'free' : 'guided');
  const [activeTaskIdx, setActiveTaskIdx] = useState(0);

  const initP =
    externalPreset?.unitId === 'u1-5-multiples'
      ? externalPreset
      : guidedTasks[0]?.preset?.unitId === 'u1-5-multiples'
        ? guidedTasks[0].preset
        : { unitId: 'u1-5-multiples' as const, baseCount: 3, multiplier: 4, mode: 'ratio' as const };

  const [baseCount, setBaseCount] = useState(initP.baseCount);
  const [multiplier, setMultiplier] = useState(initP.multiplier);
  const [grouped, setGrouped] = useState(Boolean(externalPreset));

  const onCompleteRef = useRef(onCompleteTask);
  onCompleteRef.current = onCompleteTask;

  useEffect(() => {
    if (externalPreset && externalPreset.unitId === 'u1-5-multiples') {
      setMode('free');
      setBaseCount(externalPreset.baseCount);
      setMultiplier(externalPreset.multiplier);
      setGrouped(true);
    }
  }, [externalPreset]);

  useEffect(() => {
    if (mode !== 'guided') return;
    const t = guidedTasks[activeTaskIdx] ?? guidedTasks[0];
    if (t && t.preset.unitId === 'u1-5-multiples') {
      setBaseCount(t.preset.baseCount);
      setMultiplier(t.preset.multiplier);
      setGrouped(false);
    }
  }, [mode, activeTaskIdx, guidedTasks]);

  const activeTask = guidedTasks[activeTaskIdx];
  useEffect(() => {
    if (mode !== 'guided' || !activeTask || completedTaskIds.includes(activeTask.id)) return;
    if (grouped) onCompleteRef.current(activeTask.id);
  }, [mode, activeTask, completedTaskIds, grouped]);

  const total = baseCount * multiplier;
  const narration = `第一排有 ${baseCount} 个作为 1 份，第二排一共有 ${total} 个，正好能圈出 ${multiplier} 份！所以 ${total} 是 ${baseCount} 的 ${multiplier} 倍，${baseCount} 的 ${multiplier} 倍是 ${total}！`;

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

      <div className="paper-card rounded-2xl p-5 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="rounded-xl bg-amber-50/70 border border-amber-200 p-3.5 block space-y-1">
            <div className="flex justify-between text-xs font-extrabold text-amber-900">
              <span>标准量（1 份的数量）：</span>
              <span>{baseCount} 个</span>
            </div>
            <input
              type="range"
              min={2}
              max={8}
              value={baseCount}
              onChange={(e) => {
                setBaseCount(Number(e.target.value));
                setGrouped(false);
              }}
              className="w-full accent-amber-500"
            />
          </label>
          <label className="rounded-xl bg-sky-50/70 border border-sky-200 p-3.5 block space-y-1">
            <div className="flex justify-between text-xs font-extrabold text-sky-900">
              <span>倍数（有几个这样的 1 份）：</span>
              <span>{multiplier} 倍</span>
            </div>
            <input
              type="range"
              min={2}
              max={7}
              value={multiplier}
              onChange={(e) => {
                setMultiplier(Number(e.target.value));
                setGrouped(false);
              }}
              className="w-full accent-sky-600"
            />
          </label>
        </div>

        {/* Visual Rows */}
        <div className="rounded-2xl bg-[#FFFDF7] border-2 border-[#EAE2D3] p-5 space-y-4">
          {/* Row 1: 1 unit */}
          <div className="space-y-1.5">
            <div className="text-xs font-extrabold text-amber-800">
              标准量（1 份 = {baseCount} 个）：
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-amber-100/80 border-2 border-amber-400">
              {Array.from({ length: baseCount }).map((_, i) => (
                <span key={i} className="w-6 h-6 rounded-full bg-amber-500 inline-block shadow-xs" />
              ))}
            </div>
          </div>

          {/* Row 2: Total */}
          <div className="space-y-1.5">
            <div className="text-xs font-extrabold text-sky-800">
              比较量（一共 {total} 个）：
            </div>
            <div className="flex flex-wrap gap-2">
              {grouped
                ? Array.from({ length: multiplier }).map((_, g) => (
                    <div
                      key={g}
                      className="flex flex-col items-center gap-1 px-2.5 py-2 rounded-2xl bg-sky-100/80 border-2 border-sky-500 animate-pop"
                    >
                      <div className="flex gap-1">
                        {Array.from({ length: baseCount }).map((__, k) => (
                          <span key={k} className="w-5 h-5 rounded-full bg-sky-500 inline-block" />
                        ))}
                      </div>
                      <span className="text-[11px] font-black text-sky-800">第 {g + 1} 份</span>
                    </div>
                  ))
                : Array.from({ length: total }).map((_, i) => (
                    <span key={i} className="w-5 h-5 rounded-full bg-sky-400 inline-block" />
                  ))}
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setGrouped((g) => !g)}
              className="touch-btn px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-sm inline-flex items-center gap-2 shadow-sm animate-guide-pulse"
            >
              <CircleDot className="w-4 h-4" />
              {grouped ? '取消圈画（还原散排）' : `按 1 份（${baseCount}个）圈一圈数几倍！`}
            </button>

            {grouped && (
              <div className="flex flex-wrap gap-3 text-sm font-black animate-pop">
                <span className="px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-900">
                  求几倍（除）：{total} ÷ {baseCount} = {multiplier}
                </span>
                <span className="px-3 py-1.5 rounded-xl bg-sky-100 text-sky-900">
                  求几倍是多少（乘）：{baseCount} × {multiplier} = {total}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
