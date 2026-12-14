import React, { useEffect, useRef, useState } from 'react';
import { FastForward, Play, RotateCcw } from 'lucide-react';
import type { GuidedTask, LabPreset } from '../../types/curriculum';
import { LabModeHeader } from '../../components/labs/LabModeHeader';

interface ClockTimeLabProps {
  guidedTasks: GuidedTask[];
  completedTaskIds: string[];
  onCompleteTask: (taskId: string) => void;
  externalPreset?: LabPreset | null;
}

function pad2(n: number) {
  return String(n).padStart(2, '0');
}

export const ClockTimeLab: React.FC<ClockTimeLabProps> = ({
  guidedTasks,
  completedTaskIds,
  onCompleteTask,
  externalPreset,
}) => {
  const [mode, setMode] = useState<'guided' | 'free'>(externalPreset ? 'free' : 'guided');
  const [activeTaskIdx, setActiveTaskIdx] = useState(0);

  const initP =
    externalPreset?.unitId === 'u1-1-time'
      ? externalPreset
      : guidedTasks[0]?.preset?.unitId === 'u1-1-time'
        ? guidedTasks[0].preset
        : { unitId: 'u1-1-time' as const, mode: 'clock' as const, startH: 8, startM: 10 };

  const [tab, setTab] = useState<'clock' | 'elapsed'>(initP.mode);
  const [hour, setHour] = useState(initP.startH);
  const [minute, setMinute] = useState(initP.startM);
  const [second, setSecond] = useState(0);
  const [totalAddedSec, setTotalAddedSec] = useState(0);
  const [animating60, setAnimating60] = useState(false);

  // Elapsed tab state
  const [startH, setStartH] = useState(initP.startH);
  const [startM, setStartM] = useState(initP.startM);
  const [endH, setEndH] = useState(initP.endH ?? 8);
  const [endM, setEndM] = useState(initP.endM ?? 10);
  const [showJumpProof, setShowJumpProof] = useState(false);

  const onCompleteRef = useRef(onCompleteTask);
  onCompleteRef.current = onCompleteTask;

  useEffect(() => {
    if (externalPreset && externalPreset.unitId === 'u1-1-time') {
      setMode('free');
      setTab(externalPreset.mode);
      setHour(externalPreset.startH);
      setMinute(externalPreset.startM);
      setSecond(0);
      setStartH(externalPreset.startH);
      setStartM(externalPreset.startM);
      setEndH(externalPreset.endH ?? externalPreset.startH + 1);
      setEndM(externalPreset.endM ?? 10);
      setShowJumpProof(externalPreset.mode === 'elapsed');
    }
  }, [externalPreset]);

  useEffect(() => {
    if (mode !== 'guided') return;
    const t = guidedTasks[activeTaskIdx] ?? guidedTasks[0];
    if (t && t.preset.unitId === 'u1-1-time') {
      setTab(t.preset.mode);
      setHour(t.preset.startH);
      setMinute(t.preset.startM);
      setSecond(0);
      setTotalAddedSec(0);
      setStartH(t.preset.startH);
      setStartM(t.preset.startM);
      setEndH(t.preset.endH ?? 8);
      setEndM(t.preset.endM ?? 10);
      setShowJumpProof(false);
    }
  }, [mode, activeTaskIdx, guidedTasks]);

  const advanceSeconds = (delta: number) => {
    setTotalAddedSec((prev) => prev + delta);
    setSecond((prevSec) => {
      const nextTotalSec = prevSec + delta;
      const carryMin = Math.floor(nextTotalSec / 60);
      if (carryMin > 0) {
        setMinute((prevMin) => {
          const nm = prevMin + carryMin;
          const carryH = Math.floor(nm / 60);
          if (carryH > 0) setHour((h) => ((h - 1 + carryH) % 12) + 1);
          return nm % 60;
        });
      }
      return nextTotalSec % 60;
    });
  };

  // Animated 60-second sweep
  useEffect(() => {
    if (!animating60) return;
    let stepped = 0;
    const timer = window.setInterval(() => {
      stepped += 3;
      advanceSeconds(3);
      if (stepped >= 60) {
        window.clearInterval(timer);
        setAnimating60(false);
      }
    }, 55);
    return () => window.clearInterval(timer);
  }, [animating60]);

  const activeTask = guidedTasks[activeTaskIdx];
  useEffect(() => {
    if (mode !== 'guided' || !activeTask || completedTaskIds.includes(activeTask.id)) return;
    if (activeTask.id === 'time-task-1' && totalAddedSec >= 60) {
      onCompleteRef.current(activeTask.id);
    } else if (activeTask.id === 'time-task-2' && totalAddedSec >= 15) {
      onCompleteRef.current(activeTask.id);
    } else if (activeTask.id === 'time-conv-1' && totalAddedSec >= 85) {
      onCompleteRef.current(activeTask.id);
    } else if (activeTask.id === 'time-elap-1' && showJumpProof) {
      onCompleteRef.current(activeTask.id);
    }
  }, [mode, activeTask, completedTaskIds, totalAddedSec, showJumpProof]);

  // Elapsed computation
  const startTotalMin = startH * 60 + startM;
  const endTotalMin = Math.max(startTotalMin, endH * 60 + endM);
  const elapsedMin = endTotalMin - startTotalMin;
  const crossesHour = endH > startH;
  const toNextHourMin = crossesHour ? 60 - startM : 0;
  const fullMiddleHours = crossesHour ? Math.max(0, endH - startH - 1) : 0;

  const hAngle = ((hour % 12) + minute / 60) * 30;
  const mAngle = (minute + second / 60) * 6;
  const sAngle = second * 6;

  const narration =
    tab === 'clock'
      ? `现在钟面显示 ${hour} 时 ${minute} 分 ${second} 秒，累计走了 ${totalAddedSec} 秒，即 ${Math.floor(totalAddedSec / 60)} 分 ${totalAddedSec % 60} 秒。`
      : `从 ${startH}:${pad2(startM)} 到 ${endH}:${pad2(endM)}，一共经过了 ${elapsedMin} 分钟。${
          crossesHour
            ? `先从 ${startH}:${pad2(startM)} 跳到 ${startH + 1}:00 是 ${toNextHourMin} 分钟，再加上后面 ${fullMiddleHours > 0 ? `${fullMiddleHours}小时` : ''}${endM} 分钟！`
            : ''
        }`;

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
            onClick={() => setTab('clock')}
            className={`touch-btn px-4 py-2 rounded-xl text-sm font-bold border ${
              tab === 'clock' ? 'bg-sky-600 text-white border-sky-700' : 'bg-white text-stone-700 border-stone-200'
            }`}
          >
            ⏱️ 互动三针钟表（秒分联动）
          </button>
          <button
            type="button"
            onClick={() => setTab('elapsed')}
            className={`touch-btn px-4 py-2 rounded-xl text-sm font-bold border ${
              tab === 'elapsed' ? 'bg-sky-600 text-white border-sky-700' : 'bg-white text-stone-700 border-stone-200'
            }`}
          >
            📏 经过时间分段跳整点数轴
          </button>
        </div>
      )}

      {tab === 'clock' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 paper-card rounded-2xl p-5 flex flex-col items-center space-y-4">
            <svg viewBox="0 0 220 220" width={230} height={230} className="select-none">
              <circle cx={110} cy={110} r={100} fill="#FFFDF7" stroke="#D97706" strokeWidth={5} />
              {Array.from({ length: 60 }).map((_, i) => {
                const ang = (i * 6 - 90) * (Math.PI / 180);
                const isMajor = i % 5 === 0;
                const r1 = isMajor ? 84 : 90;
                const r2 = 96;
                return (
                  <line
                    key={i}
                    x1={110 + r1 * Math.cos(ang)}
                    y1={110 + r1 * Math.sin(ang)}
                    x2={110 + r2 * Math.cos(ang)}
                    y2={110 + r2 * Math.sin(ang)}
                    stroke={isMajor ? '#78716C' : '#D6D3D1'}
                    strokeWidth={isMajor ? 2.5 : 1.2}
                  />
                );
              })}
              {Array.from({ length: 12 }).map((_, i) => {
                const ang = ((i + 1) * 30 - 90) * (Math.PI / 180);
                return (
                  <text
                    key={i}
                    x={110 + 71 * Math.cos(ang)}
                    y={110 + 71 * Math.sin(ang) + 5}
                    textAnchor="middle"
                    fontSize="14"
                    fontWeight="800"
                    fill="#292524"
                  >
                    {i + 1}
                  </text>
                );
              })}
              {/* Hour */}
              <line
                x1={110}
                y1={110}
                x2={110 + 46 * Math.sin((hAngle * Math.PI) / 180)}
                y2={110 - 46 * Math.cos((hAngle * Math.PI) / 180)}
                stroke="#1F2937"
                strokeWidth={5.5}
                strokeLinecap="round"
              />
              {/* Minute */}
              <line
                x1={110}
                y1={110}
                x2={110 + 68 * Math.sin((mAngle * Math.PI) / 180)}
                y2={110 - 68 * Math.cos((mAngle * Math.PI) / 180)}
                stroke="#0EA5E9"
                strokeWidth={3.5}
                strokeLinecap="round"
              />
              {/* Second */}
              <line
                x1={110}
                y1={110}
                x2={110 + 82 * Math.sin((sAngle * Math.PI) / 180)}
                y2={110 - 82 * Math.cos((sAngle * Math.PI) / 180)}
                stroke="#F43F5E"
                strokeWidth={2}
                strokeLinecap="round"
              />
              <circle cx={110} cy={110} r={5} fill="#1F2937" />
            </svg>

            <div className="px-5 py-2.5 rounded-2xl bg-stone-900 text-white font-mono text-2xl font-black tracking-widest">
              {pad2(hour)}:{pad2(minute)}:<span className="text-rose-400">{pad2(second)}</span>
            </div>
          </div>

          <div className="lg:col-span-6 paper-card rounded-2xl p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="font-black text-stone-800">动手拨动秒针，观察 60 进率：</div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={animating60}
                  onClick={() => setAnimating60(true)}
                  className="col-span-2 touch-btn px-4 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 shadow-sm animate-guide-pulse"
                >
                  <FastForward className="w-4 h-4" />
                  加速看秒针走 1 圈（60 秒 = 1 分）
                </button>
                <button
                  type="button"
                  onClick={() => advanceSeconds(1)}
                  className="touch-btn px-3 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-800 font-bold text-sm"
                >
                  +1 秒（1 小格）
                </button>
                <button
                  type="button"
                  onClick={() => advanceSeconds(5)}
                  className="touch-btn px-3 py-2.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-800 font-bold text-sm"
                >
                  +5 秒（1 大格）
                </button>
                <button
                  type="button"
                  onClick={() => advanceSeconds(60)}
                  className="touch-btn px-3 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 font-bold text-sm"
                >
                  +60 秒（直接加 1 分）
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSecond(0);
                    setTotalAddedSec(0);
                  }}
                  className="touch-btn px-3 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-sm inline-flex items-center justify-center gap-1"
                >
                  <RotateCcw className="w-4 h-4" /> 累计清零
                </button>
              </div>
            </div>

            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 space-y-1.5 text-sm">
              <div className="font-black text-amber-900">实时换算看板：</div>
              <div className="text-stone-700 font-bold">
                累计走了 <span className="text-rose-600 text-lg">{totalAddedSec}</span> 秒 ={' '}
                <span className="text-sky-700 text-lg">{Math.floor(totalAddedSec / 60)}</span> 分{' '}
                <span className="text-rose-600 text-lg">{totalAddedSec % 60}</span> 秒
              </div>
              <p className="text-xs text-stone-500">
                黑短针=时针，蓝长针=分针，红细针=秒针。每满 60 秒自动进 1 分！
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="paper-card rounded-2xl p-5 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-3.5 space-y-2">
              <div className="text-xs font-extrabold text-amber-900">开始时刻</div>
              <div className="flex items-center gap-2">
                <select
                  value={startH}
                  onChange={(e) => {
                    const nh = Number(e.target.value);
                    setStartH(nh);
                    if (endH < nh) setEndH(nh);
                  }}
                  className="px-3 py-2 rounded-xl border border-amber-300 bg-white font-bold"
                >
                  {[6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17].map((h) => (
                    <option key={h} value={h}>
                      {h} 时
                    </option>
                  ))}
                </select>
                <select
                  value={startM}
                  onChange={(e) => setStartM(Number(e.target.value))}
                  className="px-3 py-2 rounded-xl border border-amber-300 bg-white font-bold"
                >
                  {[0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55].map((m) => (
                    <option key={m} value={m}>
                      {pad2(m)} 分
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="rounded-xl bg-sky-50/70 border border-sky-200 p-3.5 space-y-2">
              <div className="text-xs font-extrabold text-sky-900">结束时刻</div>
              <div className="flex items-center gap-2">
                <select
                  value={endH}
                  onChange={(e) => setEndH(Math.max(startH, Number(e.target.value)))}
                  className="px-3 py-2 rounded-xl border border-sky-300 bg-white font-bold"
                >
                  {[6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18].map((h) => (
                    <option key={h} value={h} disabled={h < startH}>
                      {h} 时
                    </option>
                  ))}
                </select>
                <select
                  value={endM}
                  onChange={(e) => setEndM(Number(e.target.value))}
                  className="px-3 py-2 rounded-xl border border-sky-300 bg-white font-bold"
                >
                  {[0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55].map((m) => (
                    <option key={m} value={m}>
                      {pad2(m)} 分
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="text-center">
            <button
              type="button"
              onClick={() => setShowJumpProof(true)}
              className="touch-btn px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-sm inline-flex items-center gap-2 shadow-sm"
            >
              <Play className="w-4 h-4 fill-current" />
              演示分段跳整点算经过时间！
            </button>
          </div>

          {showJumpProof && (
            <div className="rounded-2xl bg-emerald-50/80 border-2 border-emerald-200 p-5 space-y-4 animate-pop">
              {/* Timeline visual */}
              <div className="flex flex-wrap items-center justify-center gap-2 text-sm font-black">
                <span className="px-3 py-1.5 rounded-xl bg-amber-500 text-white">
                  {startH}:{pad2(startM)}
                </span>
                {crossesHour ? (
                  <>
                    <span className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900">
                      ── +{toNextHourMin}分 ──▶
                    </span>
                    <span className="px-3 py-1.5 rounded-xl bg-stone-800 text-white">
                      {startH + 1}:00 (整点)
                    </span>
                    {fullMiddleHours > 0 && (
                      <>
                        <span className="px-2.5 py-1 rounded-lg bg-purple-100 text-purple-900">
                          ── +{fullMiddleHours}小时({fullMiddleHours * 60}分) ──▶
                        </span>
                        <span className="px-3 py-1.5 rounded-xl bg-stone-800 text-white">
                          {endH}:00
                        </span>
                      </>
                    )}
                    {endM > 0 && (
                      <span className="px-2.5 py-1 rounded-lg bg-sky-100 text-sky-900">
                        ── +{endM}分 ──▶
                      </span>
                    )}
                  </>
                ) : (
                  <span className="px-3 py-1 rounded-lg bg-emerald-100 text-emerald-900">
                    ── +{elapsedMin}分 ──▶
                  </span>
                )}
                <span className="px-3 py-1.5 rounded-xl bg-sky-600 text-white">
                  {endH}:{pad2(endM)}
                </span>
              </div>
              <p className="text-center font-black text-emerald-900 text-base">
                总共经过：{elapsedMin} 分钟
                {elapsedMin >= 60 && `（也就是 ${Math.floor(elapsedMin / 60)} 小时 ${elapsedMin % 60} 分钟）`}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
