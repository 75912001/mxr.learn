import React, { useEffect, useRef, useState } from 'react';
import type { GuidedTask, LabPreset } from '../../types/curriculum';
import { LabModeHeader } from '../../components/labs/LabModeHeader';

interface CombinatoricsLabProps {
  guidedTasks: GuidedTask[];
  completedTaskIds: string[];
  onCompleteTask: (taskId: string) => void;
  externalPreset?: LabPreset | null;
}

const TOPS = ['👕 蓝T恤', '🧥 黄卫衣', '👚 粉衬衫', '🥼 白外套'];
const BOTTOMS = ['👖 牛仔裤', '🩳 运动短裤', '👗 百褶裙', '🥾 工装裤', '🧦 休闲裤'];
const TEAMS = ['红队', '蓝队', '黄队', '绿队', '紫队', '橙队'];

export const CombinatoricsLab: React.FC<CombinatoricsLabProps> = ({
  guidedTasks,
  completedTaskIds,
  onCompleteTask,
  externalPreset,
}) => {
  const [mode, setMode] = useState<'guided' | 'free'>(externalPreset ? 'free' : 'guided');
  const [activeTaskIdx, setActiveTaskIdx] = useState(0);

  const initP =
    externalPreset?.unitId === 'u2-8-combinatorics'
      ? externalPreset
      : guidedTasks[0]?.preset?.unitId === 'u2-8-combinatorics'
        ? guidedTasks[0].preset
        : { unitId: 'u2-8-combinatorics' as const, mode: 'outfits' as const, topCount: 3, bottomCount: 4 };

  const [tab, setTab] = useState<'outfits' | 'digits' | 'matches'>(initP.mode);
  const [topCount, setTopCount] = useState(initP.topCount ?? 3);
  const [bottomCount, setBottomCount] = useState(initP.bottomCount ?? 4);
  const [showOutfits, setShowOutfits] = useState(Boolean(externalPreset));

  const [includeZero, setIncludeZero] = useState(true);
  const [digitsChecked, setDigitsChecked] = useState(false);

  const [teamCount, setTeamCount] = useState(initP.teamCount ?? 4);
  const [matchesShown, setMatchesShown] = useState(Boolean(externalPreset));

  const onCompleteRef = useRef(onCompleteTask);
  onCompleteRef.current = onCompleteTask;

  useEffect(() => {
    if (externalPreset && externalPreset.unitId === 'u2-8-combinatorics') {
      setMode('free');
      setTab(externalPreset.mode);
      if (externalPreset.topCount) setTopCount(externalPreset.topCount);
      if (externalPreset.bottomCount) setBottomCount(externalPreset.bottomCount);
      if (externalPreset.teamCount) setTeamCount(externalPreset.teamCount);
      setShowOutfits(true);
      setMatchesShown(true);
    }
  }, [externalPreset]);

  useEffect(() => {
    if (mode !== 'guided') return;
    const t = guidedTasks[activeTaskIdx] ?? guidedTasks[0];
    if (t && t.preset.unitId === 'u2-8-combinatorics') {
      setTab(t.preset.mode);
      if (t.preset.topCount) setTopCount(t.preset.topCount);
      if (t.preset.bottomCount) setBottomCount(t.preset.bottomCount);
      if (t.preset.teamCount) setTeamCount(t.preset.teamCount);
      setShowOutfits(false);
      setDigitsChecked(false);
      setMatchesShown(false);
    }
  }, [mode, activeTaskIdx, guidedTasks]);

  const activeTask = guidedTasks[activeTaskIdx];
  useEffect(() => {
    if (mode !== 'guided' || !activeTask || completedTaskIds.includes(activeTask.id)) return;
    if (activeTask.id === 'cmb-task-1' && showOutfits) onCompleteRef.current(activeTask.id);
    if (activeTask.id === 'cmb-task-2' && tab === 'digits' && digitsChecked) {
      onCompleteRef.current(activeTask.id);
    }
    if (activeTask.id === 'cmb-match-1' && tab === 'matches' && matchesShown) {
      onCompleteRef.current(activeTask.id);
    }
  }, [mode, activeTask, completedTaskIds, tab, showOutfits, digitsChecked, matchesShown]);

  const digitCards = includeZero ? [0, 2, 5, 8] : [1, 3, 5, 8];
  const validTwoDigits: string[] = [];
  for (const tens of digitCards) {
    if (tens === 0) continue;
    for (const ones of digitCards) {
      if (ones !== tens) validTwoDigits.push(`${tens}${ones}`);
    }
  }

  const matchPairs: [number, number][] = [];
  for (let i = 0; i < teamCount; i++) {
    for (let j = i + 1; j < teamCount; j++) {
      matchPairs.push([i, j]);
    }
  }

  const narration =
    tab === 'outfits'
      ? `${topCount} 件上衣配 ${bottomCount} 条裤子，每件上衣有 ${bottomCount} 种穿法，一共 ${topCount} × ${bottomCount} = ${topCount * bottomCount} 种！`
      : tab === 'digits'
        ? `用 ${digitCards.join('、')} 组没有重复数字的两位数：${includeZero ? '0 不能放十位，十位只能选 3 个数，3 × 3 = 9 个' : '没有 0，十位 4 种 × 个位 3 种 = 12 个'}！`
        : `${teamCount} 支球队单循环比赛，按顺序只和后面的队连线，一共 ${matchPairs.length} 场，绝不重复！`;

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
            { id: 'outfits', label: '👕 衣橱乘法搭配' },
            { id: 'digits', label: '🔢 含 0 数字组两位数' },
            { id: 'matches', label: '🤝 握手/比赛圆桌连线' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as 'outfits' | 'digits' | 'matches')}
              className={`touch-btn px-4 py-2 rounded-xl text-sm font-bold border ${
                tab === t.id ? 'bg-sky-600 text-white border-sky-700' : 'bg-white text-stone-700 border-stone-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      {tab === 'outfits' && (
        <div className="paper-card rounded-2xl p-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <label className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs font-bold block">
              上衣件数：{topCount} 件
              <input
                type="range"
                min={2}
                max={4}
                value={topCount}
                onChange={(e) => setTopCount(Number(e.target.value))}
                className="w-full accent-amber-500 mt-1"
              />
            </label>
            <label className="rounded-xl bg-sky-50 border border-sky-200 p-3 text-xs font-bold block">
              裤子条数：{bottomCount} 条
              <input
                type="range"
                min={2}
                max={5}
                value={bottomCount}
                onChange={(e) => setBottomCount(Number(e.target.value))}
                className="w-full accent-sky-600 mt-1"
              />
            </label>
          </div>

          <div className="text-center">
            <button
              type="button"
              onClick={() => setShowOutfits(true)}
              className="touch-btn px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-sm shadow-sm animate-guide-pulse"
            >
              展开全部有序搭配（{topCount} × {bottomCount} = {topCount * bottomCount} 种）
            </button>
          </div>

          {showOutfits && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 animate-pop">
              {TOPS.slice(0, topCount).map((top, ti) => (
                <div key={ti} className="rounded-xl bg-[#FFFDF7] border border-amber-200 p-3 space-y-2">
                  <div className="font-black text-sm text-amber-900">固定 {top}：</div>
                  <div className="flex flex-wrap gap-1.5">
                    {BOTTOMS.slice(0, bottomCount).map((bot, bi) => (
                      <span
                        key={bi}
                        className="px-2.5 py-1 rounded-lg bg-sky-50 border border-sky-200 text-xs font-bold text-sky-900"
                      >
                        {top.slice(0, 2)} + {bot}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'digits' && (
        <div className="paper-card rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-sm font-black text-stone-700">当前卡片：</span>
              {digitCards.map((d) => (
                <span
                  key={d}
                  className={`w-10 h-10 rounded-xl font-black text-xl flex items-center justify-center border-2 ${
                    d === 0
                      ? 'bg-rose-100 border-rose-400 text-rose-700'
                      : 'bg-amber-100 border-amber-400 text-amber-900'
                  }`}
                >
                  {d}
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                setIncludeZero((z) => !z);
                setDigitsChecked(true);
              }}
              className="touch-btn px-4 py-2 rounded-xl bg-sky-600 text-white text-xs font-extrabold"
            >
              {includeZero ? '切换为无 0 卡片对比（1,3,5,8）' : '切回含 0 陷阱卡片（0,2,5,8）'}
            </button>
          </div>

          {includeZero && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-sm font-bold text-rose-900">
              🚫 记住铁律：<strong>0 不能排在十位！</strong>所以十位只能从 {digitCards.filter((d) => d !== 0).join('、')} 里选（3 种），个位可以从剩下的 3 张（含 0）里选，共 3 × 3 = 9 个！
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            {validTwoDigits.map((num) => (
              <span
                key={num}
                className="px-3.5 py-2 rounded-xl bg-emerald-50 border-2 border-emerald-300 font-mono text-lg font-black text-emerald-900"
              >
                {num}
              </span>
            ))}
          </div>
          <div className="text-center">
            <button
              type="button"
              onClick={() => setDigitsChecked(true)}
              className="touch-btn px-5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-extrabold"
            >
              ✓ 确认共组成 {validTwoDigits.length} 个无重复两位数！
            </button>
          </div>
        </div>
      )}

      {tab === 'matches' && (
        <div className="paper-card rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="text-sm font-black text-stone-700 flex items-center gap-3">
              参赛球队数：{teamCount} 支
              <input
                type="range"
                min={3}
                max={6}
                value={teamCount}
                onChange={(e) => {
                  setTeamCount(Number(e.target.value));
                  setMatchesShown(true);
                }}
                className="w-36 accent-amber-500"
              />
            </label>
            <button
              type="button"
              onClick={() => setMatchesShown(true)}
              className="touch-btn px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-extrabold shadow-sm animate-guide-pulse"
            >
              画不重复对阵连线！（共 {matchPairs.length} 场）
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <svg viewBox="0 0 240 240" width={230} height={230} className="mx-auto select-none">
              {matchesShown &&
                matchPairs.map(([i, j], k) => {
                  const a1 = (i * 2 * Math.PI) / teamCount - Math.PI / 2;
                  const a2 = (j * 2 * Math.PI) / teamCount - Math.PI / 2;
                  const colors = ['#F59E0B', '#0EA5E9', '#10B981', '#F43F5E', '#8B5CF6'];
                  return (
                    <line
                      key={k}
                      x1={120 + 82 * Math.cos(a1)}
                      y1={120 + 82 * Math.sin(a1)}
                      x2={120 + 82 * Math.cos(a2)}
                      y2={120 + 82 * Math.sin(a2)}
                      stroke={colors[i % colors.length]}
                      strokeWidth={3}
                      strokeOpacity={0.85}
                    />
                  );
                })}
              {Array.from({ length: teamCount }).map((_, i) => {
                const ang = (i * 2 * Math.PI) / teamCount - Math.PI / 2;
                const x = 120 + 82 * Math.cos(ang);
                const y = 120 + 82 * Math.sin(ang);
                return (
                  <g key={i}>
                    <circle cx={x} cy={y} r={22} fill="#FFFDF7" stroke="#1F2937" strokeWidth={2.5} />
                    <text x={x} y={y + 4} textAnchor="middle" fontSize="11" fontWeight="900" fill="#1F2937">
                      {TEAMS[i]}
                    </text>
                  </g>
                );
              })}
            </svg>

            <div className="space-y-2">
              <div className="text-sm font-black text-emerald-900">
                有序算式：
                {Array.from({ length: teamCount - 1 }, (_, k) => teamCount - 1 - k).join(' + ')} ={' '}
                <span className="text-xl text-rose-600">{matchPairs.length}</span> 场！
              </div>
              <div className="flex flex-wrap gap-1.5">
                {matchPairs.map(([i, j], k) => (
                  <span
                    key={k}
                    className="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-xs font-bold text-stone-700"
                  >
                    {TEAMS[i]} vs {TEAMS[j]}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
