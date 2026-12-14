import React from 'react';
import { CheckCircle2, Sparkles, Volume2, Wand2 } from 'lucide-react';
import type { GuidedTask } from '../../types/curriculum';
import { speakChinese } from '../../services/speech';

interface LabModeHeaderProps {
  mode: 'guided' | 'free';
  onModeChange: (mode: 'guided' | 'free') => void;
  guidedTasks: GuidedTask[];
  activeTaskIdx: number;
  onSelectTask: (idx: number) => void;
  completedTaskIds: string[];
  narration: string;
}

export const LabModeHeader: React.FC<LabModeHeaderProps> = ({
  mode,
  onModeChange,
  guidedTasks,
  activeTaskIdx,
  onSelectTask,
  completedTaskIds,
  narration,
}) => {
  const activeTask = guidedTasks[activeTaskIdx];
  const isDone = activeTask ? completedTaskIds.includes(activeTask.id) : false;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl bg-amber-100/70 p-1 border border-amber-200">
          <button
            type="button"
            onClick={() => onModeChange('guided')}
            className={`touch-btn px-4 py-2 rounded-lg text-sm font-bold transition-colors ${
              mode === 'guided'
                ? 'bg-white text-amber-900 shadow-sm'
                : 'text-amber-800/75 hover:text-amber-900'
            }`}
          >
            🎯 引导探索 ({guidedTasks.filter((t) => completedTaskIds.includes(t.id)).length}/{guidedTasks.length})
          </button>
          <button
            type="button"
            onClick={() => onModeChange('free')}
            className={`touch-btn px-4 py-2 rounded-lg text-sm font-bold transition-colors flex items-center gap-1.5 ${
              mode === 'free'
                ? 'bg-white text-sky-900 shadow-sm'
                : 'text-amber-800/75 hover:text-amber-900'
            }`}
          >
            <Wand2 className="w-4 h-4" />
            自由实验 / 家长出题演示
          </button>
        </div>

        <button
          type="button"
          onClick={() => speakChinese(narration)}
          className="touch-btn inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-stone-200 hover:bg-amber-50 text-xs font-bold text-stone-700"
        >
          <Volume2 className="w-4 h-4 text-amber-600" />
          朗读讲解
        </button>
      </div>

      {mode === 'guided' && guidedTasks.length > 0 && (
        <div className="paper-card rounded-2xl p-4 bg-gradient-to-r from-amber-50/80 to-orange-50/40 space-y-2">
          <div className="flex flex-wrap gap-2">
            {guidedTasks.map((t, idx) => {
              const done = completedTaskIds.includes(t.id);
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onSelectTask(idx)}
                  className={`touch-btn px-3.5 py-2 rounded-xl text-sm font-bold flex items-center gap-1.5 border transition-colors ${
                    idx === activeTaskIdx
                      ? 'bg-amber-500 text-white border-amber-600 shadow-sm'
                      : done
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-white text-stone-700 border-stone-200 hover:border-amber-300'
                  }`}
                >
                  {done && <CheckCircle2 className="w-4 h-4" />}
                  {t.title}
                </button>
              );
            })}
          </div>
          {activeTask && (
            <p className="text-sm text-stone-700 leading-relaxed">
              <span className="font-bold text-amber-800">动手任务：</span>
              {activeTask.instruction}
            </p>
          )}
          {isDone && activeTask && (
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-100 text-emerald-900 font-bold text-sm animate-pop">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              {activeTask.completionTip}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
