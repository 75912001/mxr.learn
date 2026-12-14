import React, { useEffect, useRef, useState } from 'react';
import { Combine, Split } from 'lucide-react';
import type { GuidedTask, LabPreset } from '../../types/curriculum';
import { LabModeHeader } from '../../components/labs/LabModeHeader';

interface CompoundTableLabProps {
  guidedTasks: GuidedTask[];
  completedTaskIds: string[];
  onCompleteTask: (taskId: string) => void;
  externalPreset?: LabPreset | null;
}

const COLS = ['足球', '画画', '编程', '阅读'];

export const CompoundTableLab: React.FC<CompoundTableLabProps> = ({
  guidedTasks,
  completedTaskIds,
  onCompleteTask,
  externalPreset,
}) => {
  const [mode, setMode] = useState<'guided' | 'free'>(externalPreset ? 'free' : 'guided');
  const [activeTaskIdx, setActiveTaskIdx] = useState(0);
  const [merged, setMerged] = useState(Boolean(externalPreset?.unitId === 'u2-3-tables' && externalPreset.merged));
  const [boys, setBoys] = useState([12, 4, 9, 5]);
  const [girls, setGirls] = useState([3, 14, 6, 8]);
  const [selectedCell, setSelectedCell] = useState<{ row: 0 | 1; col: number } | null>(null);
  const [editedOnce, setEditedOnce] = useState(false);

  const onCompleteRef = useRef(onCompleteTask);
  onCompleteRef.current = onCompleteTask;

  useEffect(() => {
    if (externalPreset && externalPreset.unitId === 'u2-3-tables') {
      setMode('free');
      setMerged(externalPreset.merged ?? true);
    }
  }, [externalPreset]);

  useEffect(() => {
    if (mode !== 'guided') return;
    const t = guidedTasks[activeTaskIdx] ?? guidedTasks[0];
    if (t && t.preset.unitId === 'u2-3-tables') {
      setMerged(Boolean(t.preset.merged));
      setSelectedCell(null);
      setEditedOnce(false);
    }
  }, [mode, activeTaskIdx, guidedTasks]);

  const activeTask = guidedTasks[activeTaskIdx];
  useEffect(() => {
    if (mode !== 'guided' || !activeTask || completedTaskIds.includes(activeTask.id)) return;
    if (activeTask.id === 'tbl-task-1' && merged && selectedCell !== null) {
      onCompleteRef.current(activeTask.id);
    } else if (activeTask.id === 'tbl-task-2' && merged && editedOnce) {
      onCompleteRef.current(activeTask.id);
    }
  }, [mode, activeTask, completedTaskIds, merged, selectedCell, editedOnce]);

  const boysSum = boys.reduce((a, b) => a + b, 0);
  const girlsSum = girls.reduce((a, b) => a + b, 0);
  const colSums = COLS.map((_, i) => boys[i] + girls[i]);
  const grandTotal = boysSum + girlsSum;
  const maxColIdx = colSums.indexOf(Math.max(...colSums));

  const tweak = (row: 0 | 1, col: number, delta: number) => {
    setEditedOnce(true);
    if (row === 0) {
      setBoys((prev) => prev.map((v, i) => (i === col ? Math.max(0, Math.min(30, v + delta)) : v)));
    } else {
      setGirls((prev) => prev.map((v, i) => (i === col ? Math.max(0, Math.min(30, v + delta)) : v)));
    }
  };

  const narration = !merged
    ? '现在是男生和女生两张分开的单式统计表，点击合并按钮把它们合成一张复式统计表吧！'
    : selectedCell
      ? `十字交叉定位：${selectedCell.row === 0 ? '男生' : '女生'}喜欢${COLS[selectedCell.col]}的有 ${
          selectedCell.row === 0 ? boys[selectedCell.col] : girls[selectedCell.col]
        } 人！`
      : `复式统计表总计 ${grandTotal} 人，最受欢迎的项目是${COLS[maxColIdx]}（共 ${colSums[maxColIdx]} 人）！`;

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
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="font-black text-stone-800">
            {merged ? '📊 复式统计表（点击任意数据格体验十字交叉定位）' : '📄 两张分开的单式统计表'}
          </div>
          <button
            type="button"
            onClick={() => setMerged((m) => !m)}
            className="touch-btn px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-sm inline-flex items-center gap-2 shadow-sm animate-guide-pulse"
          >
            {merged ? <Split className="w-4 h-4" /> : <Combine className="w-4 h-4" />}
            {merged ? '拆回两张单式表对比' : '一键合并成复式统计表！'}
          </button>
        </div>

        {!merged ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl border-2 border-sky-200 bg-sky-50/40 p-4 space-y-2">
              <div className="font-black text-sky-900 text-sm text-center">单式表 1：男生最喜欢的社团</div>
              <table className="w-full text-center text-sm bg-white rounded-xl overflow-hidden border border-sky-200">
                <thead className="bg-sky-100 text-sky-900 font-bold">
                  <tr>
                    <th className="py-2">项目</th>
                    {COLS.map((c) => (
                      <th key={c} className="py-2">{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr className="font-black text-stone-800">
                    <td className="py-2.5 bg-sky-50">人数</td>
                    {boys.map((v, i) => (
                      <td key={i} className="py-2.5">{v}</td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="rounded-2xl border-2 border-rose-200 bg-rose-50/40 p-4 space-y-2">
              <div className="font-black text-rose-900 text-sm text-center">单式表 2：女生最喜欢的社团</div>
              <table className="w-full text-center text-sm bg-white rounded-xl overflow-hidden border border-rose-200">
                <thead className="bg-rose-100 text-rose-900 font-bold">
                  <tr>
                    <th className="py-2">项目</th>
                    {COLS.map((c) => (
                      <th key={c} className="py-2">{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr className="font-black text-stone-800">
                    <td className="py-2.5 bg-rose-50">人数</td>
                    {girls.map((v, i) => (
                      <td key={i} className="py-2.5">{v}</td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="space-y-4 animate-pop">
            <div className="overflow-x-auto">
              <table className="w-full text-center text-sm border-collapse bg-white rounded-2xl overflow-hidden border-2 border-stone-300">
                <thead>
                  <tr className="bg-amber-100/80 text-stone-800 font-black">
                    <th className="p-3 border border-stone-300 text-xs">性别 \ 项目（人）</th>
                    {COLS.map((c, idx) => (
                      <th
                        key={c}
                        className={`p-3 border border-stone-300 ${
                          selectedCell?.col === idx ? 'bg-sky-200 text-sky-900' : ''
                        }`}
                      >
                        {c}
                      </th>
                    ))}
                    <th className="p-3 border border-stone-300 bg-emerald-100 text-emerald-900">行合计</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { label: '男生', data: boys, row: 0 as const, sum: boysSum },
                    { label: '女生', data: girls, row: 1 as const, sum: girlsSum },
                  ].map((r) => (
                    <tr key={r.label}>
                      <td
                        className={`p-3 border border-stone-300 font-black ${
                          selectedCell?.row === r.row ? 'bg-amber-200 text-amber-950' : 'bg-stone-50'
                        }`}
                      >
                        {r.label}
                      </td>
                      {r.data.map((val, cIdx) => {
                        const isCross = selectedCell?.row === r.row && selectedCell?.col === cIdx;
                        const isBand = selectedCell?.row === r.row || selectedCell?.col === cIdx;
                        return (
                          <td
                            key={cIdx}
                            onClick={() => setSelectedCell({ row: r.row, col: cIdx })}
                            className={`p-2.5 border border-stone-300 cursor-pointer transition ${
                              isCross
                                ? 'bg-amber-400 text-white font-black ring-2 ring-amber-600'
                                : isBand
                                  ? 'bg-amber-50 font-bold'
                                  : 'hover:bg-stone-50 font-bold'
                            }`}
                          >
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  tweak(r.row, cIdx, -1);
                                }}
                                className="w-6 h-6 rounded-md bg-stone-200/80 hover:bg-stone-300 text-stone-800 font-black text-xs"
                              >
                                -
                              </button>
                              <span className="text-base min-w-[24px]">{val}</span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  tweak(r.row, cIdx, 1);
                                }}
                                className="w-6 h-6 rounded-md bg-stone-200/80 hover:bg-stone-300 text-stone-800 font-black text-xs"
                              >
                                +
                              </button>
                            </div>
                          </td>
                        );
                      })}
                      <td className="p-3 border border-stone-300 bg-emerald-50 font-black text-emerald-900">
                        {r.sum}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-emerald-50 font-black text-emerald-900">
                    <td className="p-3 border border-stone-300">列合计</td>
                    {colSums.map((s, idx) => (
                      <td key={idx} className="p-3 border border-stone-300">
                        {s}
                      </td>
                    ))}
                    <td className="p-3 border border-stone-300 bg-emerald-200 text-emerald-950 text-base">
                      总计 {grandTotal}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="rounded-xl bg-sky-50 border border-sky-200 p-3.5 text-sm font-bold text-sky-950 flex flex-wrap justify-between gap-2">
              <span>🏆 最受欢迎社团：{COLS[maxColIdx]}（共 {colSums[maxColIdx]} 人）</span>
              <span>✅ 双向验算：行合计之和 ({boysSum}+{girlsSum}) = 列合计之和 ({colSums.join('+')}) = {grandTotal}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
