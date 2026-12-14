import React, { useEffect, useRef, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import type { GuidedTask, LabPreset } from '../../types/curriculum';
import { LabModeHeader } from '../../components/labs/LabModeHeader';

interface CalendarTime24LabProps {
  guidedTasks: GuidedTask[];
  completedTaskIds: string[];
  onCompleteTask: (taskId: string) => void;
  externalPreset?: LabPreset | null;
}

export function isLeapYear(y: number): boolean {
  if (y % 100 === 0) return y % 400 === 0;
  return y % 4 === 0;
}

export const CalendarTime24Lab: React.FC<CalendarTime24LabProps> = ({
  guidedTasks,
  completedTaskIds,
  onCompleteTask,
  externalPreset,
}) => {
  const [mode, setMode] = useState<'guided' | 'free'>(externalPreset ? 'free' : 'guided');
  const [activeTaskIdx, setActiveTaskIdx] = useState(0);

  const initP =
    externalPreset?.unitId === 'u2-6-calendar'
      ? externalPreset
      : guidedTasks[0]?.preset?.unitId === 'u2-6-calendar'
        ? guidedTasks[0].preset
        : { unitId: 'u2-6-calendar' as const, mode: 'year' as const, year: 2025 };

  const [tab, setTab] = useState<'year' | 'time24'>(initP.mode);
  const [year, setYear] = useState(initP.year ?? 2025);
  const [hour24, setHour24] = useState(initP.hour24 ?? 9);
  const [testedYear, setTestedYear] = useState(false);

  const onCompleteRef = useRef(onCompleteTask);
  onCompleteRef.current = onCompleteTask;

  useEffect(() => {
    if (externalPreset && externalPreset.unitId === 'u2-6-calendar') {
      setMode('free');
      setTab(externalPreset.mode);
      if (externalPreset.year) setYear(externalPreset.year);
      if (externalPreset.hour24 !== undefined) setHour24(externalPreset.hour24);
    }
  }, [externalPreset]);

  useEffect(() => {
    if (mode !== 'guided') return;
    const t = guidedTasks[activeTaskIdx] ?? guidedTasks[0];
    if (t && t.preset.unitId === 'u2-6-calendar') {
      setTab(t.preset.mode);
      setYear(t.preset.year === 1900 ? 2024 : (t.preset.year ?? 2025));
      setHour24(9);
      setTestedYear(false);
    }
  }, [mode, activeTaskIdx, guidedTasks]);

  const activeTask = guidedTasks[activeTaskIdx];
  useEffect(() => {
    if (mode !== 'guided' || !activeTask || completedTaskIds.includes(activeTask.id)) return;
    if (activeTask.id === 'cal-task-1' && testedYear) onCompleteRef.current(activeTask.id);
    if (activeTask.id === 'cal-leap-1' && year === 1900) onCompleteRef.current(activeTask.id);
    if (activeTask.id === 'cal-24h-1' && tab === 'time24' && hour24 >= 15) {
      onCompleteRef.current(activeTask.id);
    }
  }, [mode, activeTask, completedTaskIds, tab, year, hour24, testedYear]);

  const leap = isLeapYear(year);
  const isCentury = year % 100 === 0;
  const monthDays = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

  const period12 =
    hour24 === 0
      ? '凌晨 12:00（半夜0时）'
      : hour24 < 6
        ? `凌晨 ${hour24}:00`
        : hour24 < 12
          ? `上午 ${hour24}:00`
          : hour24 === 12
            ? '中午 12:00'
            : hour24 < 18
              ? `下午 ${hour24 - 12}:00`
              : `晚上 ${hour24 - 12}:00`;

  const skyClass =
    hour24 < 6 || hour24 >= 20
      ? 'from-indigo-950 via-slate-900 to-indigo-900 text-white'
      : hour24 < 8 || hour24 >= 17
        ? 'from-orange-400 via-amber-300 to-sky-400 text-stone-900'
        : 'from-sky-400 via-sky-300 to-amber-100 text-stone-900';

  const narration =
    tab === 'year'
      ? `${year} 年是${leap ? '闰年，2 月有 29 天，全年 366 天' : '平年，2 月有 28 天，全年 365 天'}！${
          isCentury ? `它是整百年份，要除以 400 判断：${year} ÷ 400 ${leap ? '正好整除' : '有余数'}！` : ''
        }`
      : `24 时计时法的 ${hour24}:00，对应的普通计时法是${period12}！`;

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
            onClick={() => setTab('year')}
            className={`touch-btn px-4 py-2 rounded-xl text-sm font-bold border ${
              tab === 'year' ? 'bg-sky-600 text-white border-sky-700' : 'bg-white text-stone-700 border-stone-200'
            }`}
          >
            📅 平年/闰年与 12 个月探秘器
          </button>
          <button
            type="button"
            onClick={() => setTab('time24')}
            className={`touch-btn px-4 py-2 rounded-xl text-sm font-bold border ${
              tab === 'time24' ? 'bg-sky-600 text-white border-sky-700' : 'bg-white text-stone-700 border-stone-200'
            }`}
          >
            🌞 24 小时昼夜时间轴
          </button>
        </div>
      )}

      {tab === 'year' ? (
        <div className="paper-card rounded-2xl p-5 space-y-5">
          <div className="flex flex-wrap items-center gap-2.5 bg-amber-50/70 p-3.5 rounded-xl border border-amber-200">
            <span className="text-sm font-black text-amber-900">输入年份检测：</span>
            <input
              type="number"
              min={1600}
              max={2400}
              value={year}
              onChange={(e) => {
                setYear(Math.max(1600, Math.min(2400, Number(e.target.value) || 2024)));
                setTestedYear(true);
              }}
              className="w-24 px-3 py-1.5 rounded-xl border-2 border-amber-300 bg-white text-center font-black text-lg"
            />
            <div className="flex flex-wrap gap-1.5 ml-auto">
              {[
                { y: 2024, l: '2024 闰年' },
                { y: 2025, l: '2025 平年' },
                { y: 1900, l: '⚠️ 1900 整百陷阱' },
                { y: 2000, l: '2000 整百闰年' },
              ].map((b) => (
                <button
                  key={b.y}
                  type="button"
                  onClick={() => {
                    setYear(b.y);
                    setTestedYear(true);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-extrabold border ${
                    year === b.y
                      ? 'bg-amber-500 text-white border-amber-600'
                      : 'bg-white text-stone-700 border-stone-200'
                  }`}
                >
                  {b.l}
                </button>
              ))}
            </div>
          </div>

          {/* Leap Year Diagnosis Box */}
          <div
            className={`rounded-2xl p-4 border-2 flex flex-wrap items-center justify-between gap-3 ${
              leap ? 'bg-emerald-50 border-emerald-300' : 'bg-sky-50 border-sky-300'
            }`}
          >
            <div>
              <div className="text-lg font-black text-stone-800">
                {year} 年是 <span className={leap ? 'text-emerald-700' : 'text-sky-700'}>{leap ? '闰年' : '平年'}</span>
                （全年 {leap ? 366 : 365} 天，2 月 {leap ? 29 : 28} 天）
              </div>
              <div className="text-xs font-bold text-stone-600 mt-1">
                {isCentury
                  ? `整百年份规则（除以 400）：${year} ÷ 400 = ${Math.floor(year / 400)} …… ${year % 400} → ${
                      leap ? '能整除，是闰年！' : '有余数，所以是平年（百年不闰）！'
                    }`
                  : `一般年份规则（除以 4）：${year} ÷ 4 = ${Math.floor(year / 4)} …… ${year % 4} → ${
                      leap ? '能整除，是闰年！' : '有余数，是平年！'
                    }`}
              </div>
            </div>
          </div>

          {/* 12 Months Calendar Grid */}
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
            {monthDays.map((d, idx) => {
              const m = idx + 1;
              const style =
                m === 2
                  ? 'bg-rose-100 border-rose-300 text-rose-900'
                  : d === 31
                    ? 'bg-amber-100 border-amber-300 text-amber-950'
                    : 'bg-sky-50 border-sky-200 text-sky-900';
              return (
                <div key={m} className={`rounded-xl p-3 border-2 text-center ${style}`}>
                  <div className="text-sm font-black">{m} 月</div>
                  <div className="text-lg font-black mt-0.5">{d} 天</div>
                  <div className="text-[10px] font-bold opacity-80">
                    {m === 2 ? (leap ? '闰二月' : '平二月') : d === 31 ? '大月' : '小月'}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="paper-card rounded-2xl p-5 space-y-5">
          {/* Sky Visual Banner */}
          <div className={`rounded-2xl p-6 bg-gradient-to-r ${skyClass} transition-all duration-500 text-center space-y-2`}>
            <div className="flex justify-center">
              {hour24 >= 6 && hour24 < 19 ? (
                <Sun className="w-12 h-12 text-amber-500 drop-shadow" />
              ) : (
                <Moon className="w-12 h-12 text-amber-200 drop-shadow" />
              )}
            </div>
            <div className="text-4xl font-mono font-black tracking-wider">
              {String(hour24).padStart(2, '0')}:00
            </div>
            <div className="text-lg font-black">普通 12 时计时法：{period12}</div>
            <div className="text-xs font-bold opacity-85">
              {hour24 >= 13
                ? `转换秘密：下午/晚上 ${hour24 - 12}:00 ＋ 12 ＝ ${hour24}:00！`
                : '上午 / 中午 12 时以前：不用加 12！'}
            </div>
          </div>

          <div className="space-y-2">
            <input
              type="range"
              min={0}
              max={23}
              value={hour24}
              onChange={(e) => setHour24(Number(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />
            <div className="flex justify-between text-xs font-bold text-stone-500">
              <span>0:00 半夜</span>
              <span>6:00 清晨</span>
              <span>12:00 中午</span>
              <span>15:00 下午3时</span>
              <span>18:00 傍晚</span>
              <span>23:00 深夜</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
