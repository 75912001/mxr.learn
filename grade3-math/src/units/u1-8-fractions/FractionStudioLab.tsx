import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Layers,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  Wand2,
} from 'lucide-react';
import type { GuidedTask, LabPreset } from '../../types/curriculum';
import { FractionSvg, StackedFraction } from '../../components/math/FractionSvg';
import { speakChinese } from '../../services/speech';

interface FractionStudioLabProps {
  guidedTasks: GuidedTask[];
  completedTaskIds: string[];
  onCompleteTask: (taskId: string) => void;
  externalPreset?: LabPreset | null;
}

const CN_DIGITS = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
function fractionToChinese(num: number, den: number): string {
  return `${CN_DIGITS[den] ?? den}分之${CN_DIGITS[num] ?? num}`;
}

export const FractionStudioLab: React.FC<FractionStudioLabProps> = ({
  guidedTasks,
  completedTaskIds,
  onCompleteTask,
  externalPreset,
}) => {
  const [controlMode, setControlMode] = useState<'guided' | 'free'>(
    externalPreset ? 'free' : 'guided'
  );
  const [activeTaskIdx, setActiveTaskIdx] = useState(0);

  const initialPreset =
    externalPreset?.unitId === 'u1-8-fractions'
      ? externalPreset
      : guidedTasks[0]?.preset?.unitId === 'u1-8-fractions'
        ? guidedTasks[0].preset
        : {
            unitId: 'u1-8-fractions' as const,
            mode: 'explore' as const,
            shape: 'pizza' as const,
            leftNum: 1,
            leftDen: 4,
          };

  const [labTab, setLabTab] = useState<'explore' | 'compare' | 'arithmetic'>(initialPreset.mode);
  const [shape, setShape] = useState<'pizza' | 'bar'>(initialPreset.shape ?? 'pizza');

  // Explore state
  const [expDen, setExpDen] = useState(initialPreset.leftDen);
  const [expShaded, setExpShaded] = useState<number[]>(() =>
    externalPreset?.unitId === 'u1-8-fractions'
      ? Array.from({ length: initialPreset.leftNum }, (_, i) => i)
      : []
  );
  const [unequalDemo, setUnequalDemo] = useState(Boolean(initialPreset.unequalDemo));

  // Compare state
  const [cmpLNum, setCmpLNum] = useState(initialPreset.leftNum);
  const [cmpLDen, setCmpLDen] = useState(initialPreset.leftDen);
  const [cmpRNum, setCmpRNum] = useState(initialPreset.rightNum ?? 1);
  const [cmpRDen, setCmpRDen] = useState(initialPreset.rightDen ?? 5);
  const [overlayCompare, setOverlayCompare] = useState(false);

  // Arithmetic state
  const [arithDen, setArithDen] = useState(initialPreset.leftDen);
  const [arithOp, setArithOp] = useState<'+' | '-'>(initialPreset.op ?? '+');
  const [arithFromWhole, setArithFromWhole] = useState(Boolean(initialPreset.fromWhole));
  const [arithN1, setArithN1] = useState(
    initialPreset.fromWhole ? initialPreset.leftDen : initialPreset.leftNum
  );
  const [arithN2, setArithN2] = useState(initialPreset.rightNum ?? 2);
  const [arithCombined, setArithCombined] = useState(false);

  const applyPreset = (p: Extract<LabPreset, { unitId: 'u1-8-fractions' }>) => {
    setLabTab(p.mode);
    setShape(p.shape ?? 'pizza');
    if (p.mode === 'explore') {
      setExpDen(p.leftDen);
      // In guided mode start with 0 shaded for tasks 1 & 2 so the kid actively taps slices!
      setExpShaded(p.unequalDemo ? [0] : []);
      setUnequalDemo(Boolean(p.unequalDemo));
    } else if (p.mode === 'compare') {
      setCmpLNum(p.leftNum);
      setCmpLDen(p.leftDen);
      setCmpRNum(p.rightNum ?? 1);
      setCmpRDen(p.rightDen ?? 5);
      setOverlayCompare(false);
    } else {
      setArithDen(p.leftDen);
      setArithOp(p.op ?? '+');
      setArithFromWhole(Boolean(p.fromWhole));
      setArithN1(p.fromWhole ? p.leftDen : p.leftNum);
      setArithN2(p.rightNum ?? 2);
      setArithCombined(false);
    }
  };

  useEffect(() => {
    if (externalPreset && externalPreset.unitId === 'u1-8-fractions') {
      setControlMode('free');
      applyPreset(externalPreset);
      if (externalPreset.mode === 'explore') {
        setExpShaded(Array.from({ length: externalPreset.leftNum }, (_, i) => i));
      }
      if (externalPreset.mode === 'compare') {
        setOverlayCompare(true);
      }
      if (externalPreset.mode === 'arithmetic') {
        setArithCombined(true);
      }
    }
  }, [externalPreset]);

  useEffect(() => {
    if (controlMode !== 'guided') return;
    const task = guidedTasks[activeTaskIdx] ?? guidedTasks[0];
    if (task && task.preset.unitId === 'u1-8-fractions') {
      applyPreset(task.preset);
    }
  }, [controlMode, activeTaskIdx, guidedTasks]);

  const activeTask = guidedTasks[activeTaskIdx];
  const onCompleteRef = React.useRef(onCompleteTask);
  onCompleteRef.current = onCompleteTask;

  // Auto-detect guided task completion (guarded against duplicate calls & callback churn)
  useEffect(() => {
    if (controlMode !== 'guided' || !activeTask) return;
    if (completedTaskIds.includes(activeTask.id)) return;
    const p = activeTask.preset;
    if (p.unitId !== 'u1-8-fractions') return;

    if (p.mode === 'explore') {
      if (p.unequalDemo) {
        if (unequalDemo) onCompleteRef.current(activeTask.id);
      } else if (expDen === p.leftDen && expShaded.length === p.leftNum && !unequalDemo) {
        onCompleteRef.current(activeTask.id);
      }
    } else if (p.mode === 'compare') {
      if (overlayCompare) onCompleteRef.current(activeTask.id);
    } else if (p.mode === 'arithmetic') {
      if (arithCombined) onCompleteRef.current(activeTask.id);
    }
  }, [
    controlMode,
    activeTask,
    completedTaskIds,
    expDen,
    expShaded.length,
    unequalDemo,
    overlayCompare,
    arithCombined,
  ]);

  const toggleExploreSlice = (idx: number) => {
    setExpShaded((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx].sort((a, b) => a - b)
    );
  };

  const changeExpDen = (nextDen: number) => {
    setExpDen(nextDen);
    setExpShaded((prev) => prev.filter((i) => i < nextDen));
  };

  // Compare symbol calculation
  const leftVal = cmpLNum / cmpLDen;
  const rightVal = cmpRNum / cmpRDen;
  const cmpSymbol =
    Math.abs(leftVal - rightVal) < 1e-6 ? '=' : leftVal > rightVal ? '>' : '<';

  // Arithmetic clamped result
  const effectiveN1 = arithFromWhole ? arithDen : Math.min(arithN1, arithDen);
  const effectiveN2 =
    arithOp === '+'
      ? Math.min(arithN2, arithDen - effectiveN1)
      : Math.min(arithN2, effectiveN1);
  const arithResultNum =
    arithOp === '+' ? effectiveN1 + effectiveN2 : effectiveN1 - effectiveN2;

  const currentNarration =
    labTab === 'explore'
      ? unequalDemo
        ? '注意看！这几块切得一大一小，不是平均分，所以不能直接用分数表示！'
        : `把整个图形平均分成 ${expDen} 份，涂了其中的 ${expShaded.length} 份，写作 ${expShaded.length}/${expDen}，读作${fractionToChinese(expShaded.length, expDen)}。`
      : labTab === 'compare'
        ? `${fractionToChinese(cmpLNum, cmpLDen)} ${
            cmpSymbol === '>' ? '大于' : cmpSymbol === '<' ? '小于' : '等于'
          } ${fractionToChinese(cmpRNum, cmpRDen)}。${
            cmpLNum === cmpRNum
              ? '分子相同时，分母越大每一份越小！'
              : cmpLDen === cmpRDen
                ? '分母相同时，分子越大取的份数越多！'
                : ''
          }`
        : arithFromWhole
          ? `把 1 整块平均分成 ${arithDen} 份，变成 ${arithDen}/${arithDen}，拿走 ${effectiveN2} 份，还剩 ${arithResultNum}/${arithDen}！`
          : `${effectiveN1} 个 ${arithDen} 分之一 ${arithOp === '+' ? '加上' : '减去'} ${effectiveN2} 个 ${arithDen} 分之一，分母不变，等于 ${arithResultNum}/${arithDen}！`;

  const isCurrentTaskDone = activeTask ? completedTaskIds.includes(activeTask.id) : false;

  return (
    <div className="space-y-5">
      {/* Top Mode & Voice Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl bg-amber-100/70 p-1 border border-amber-200">
          <button
            type="button"
            onClick={() => setControlMode('guided')}
            className={`touch-btn px-4 py-2 rounded-lg text-sm font-bold transition ${
              controlMode === 'guided'
                ? 'bg-white text-amber-900 shadow-sm'
                : 'text-amber-800/75 hover:text-amber-900'
            }`}
          >
            🎯 引导探索 ({guidedTasks.filter((t) => completedTaskIds.includes(t.id)).length}/{guidedTasks.length})
          </button>
          <button
            type="button"
            onClick={() => setControlMode('free')}
            className={`touch-btn px-4 py-2 rounded-lg text-sm font-bold transition flex items-center gap-1.5 ${
              controlMode === 'free'
                ? 'bg-white text-sky-900 shadow-sm'
                : 'text-amber-800/75 hover:text-amber-900'
            }`}
          >
            <Wand2 className="w-4 h-4" />
            自由实验室
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-white border border-stone-200 p-0.5">
            <button
              type="button"
              onClick={() => setShape('pizza')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                shape === 'pizza' ? 'bg-amber-500 text-white' : 'text-stone-600 hover:bg-stone-50'
              }`}
            >
              🍕 圆形披萨
            </button>
            <button
              type="button"
              onClick={() => setShape('bar')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                shape === 'bar' ? 'bg-amber-500 text-white' : 'text-stone-600 hover:bg-stone-50'
              }`}
            >
              📏 分数长条
            </button>
          </div>
          <button
            type="button"
            onClick={() => speakChinese(currentNarration)}
            className="touch-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-stone-200 hover:bg-amber-50 text-xs font-bold text-stone-700"
          >
            <Volume2 className="w-4 h-4 text-amber-600" />
            朗读讲解
          </button>
        </div>
      </div>

      {/* Guided Task Bar OR Free Mode Sub-Tabs */}
      {controlMode === 'guided' ? (
        <div className="paper-card rounded-2xl p-4 bg-gradient-to-r from-amber-50/80 to-orange-50/40 space-y-2.5">
          <div className="flex flex-wrap gap-2">
            {guidedTasks.map((t, idx) => {
              const done = completedTaskIds.includes(t.id);
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTaskIdx(idx)}
                  className={`touch-btn px-3.5 py-2 rounded-xl text-sm font-bold flex items-center gap-1.5 border transition ${
                    idx === activeTaskIdx
                      ? 'bg-amber-500 text-white border-amber-600 shadow-sm'
                      : done
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-white text-stone-700 border-stone-200'
                  }`}
                >
                  {done && <CheckCircle2 className="w-4 h-4" />}
                  {t.title}
                </button>
              );
            })}
          </div>
          {activeTask && (
            <p className="text-sm md:text-base text-stone-700">
              <span className="font-bold text-amber-800">动手任务：</span>
              {activeTask.instruction}
            </p>
          )}
          {isCurrentTaskDone && activeTask && (
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-100 text-emerald-900 font-bold text-sm animate-pop">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              {activeTask.completionTip}
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'explore', label: '1. 切分与认识分数' },
            { id: 'compare', label: '2. 重叠直观比大小' },
            { id: 'arithmetic', label: '3. 同分母加减 & 1减分数' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setLabTab(t.id as 'explore' | 'compare' | 'arithmetic');
                setArithCombined(false);
              }}
              className={`touch-btn px-4 py-2 rounded-xl text-sm font-bold border transition ${
                labTab === t.id
                  ? 'bg-sky-600 text-white border-sky-700 shadow-sm'
                  : 'bg-white text-stone-700 border-stone-200 hover:border-sky-300'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      {/* === TAB 1: EXPLORE === */}
      {labTab === 'explore' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 paper-card rounded-2xl p-5 flex flex-col items-center justify-center space-y-5">
            <div className="flex flex-wrap items-center justify-between w-full gap-2">
              <span className="text-sm font-bold text-stone-700">
                👆 直接点击{shape === 'pizza' ? '披萨块' : '小方格'}涂色或取消涂色
              </span>
              <button
                type="button"
                onClick={() => setUnequalDemo((u) => !u)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                  unequalDemo
                    ? 'bg-rose-500 text-white border-rose-600'
                    : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                }`}
              >
                {unequalDemo ? '✓ 正在演示：非平均分陷阱（点此恢复平均分）' : '⚠️ 演示非平均分陷阱'}
              </button>
            </div>

            <div className="py-2 flex items-center justify-center min-h-[210px]">
              <FractionSvg
                shape={shape}
                denominator={expDen}
                shadedIndices={expShaded}
                unequalParts={unequalDemo}
                interactive={!unequalDemo}
                onToggleIndex={toggleExploreSlice}
                size={210}
              />
            </div>

            {/* Denominator slider */}
            <div className="w-full max-w-md space-y-2 bg-amber-50/70 rounded-xl p-3.5 border border-amber-200">
              <div className="flex justify-between text-sm font-bold text-stone-700">
                <span>平均分成几份（分母）：</span>
                <span className="text-sky-700 text-base">{expDen} 份</span>
              </div>
              <input
                type="range"
                min={2}
                max={10}
                value={expDen}
                onChange={(e) => changeExpDen(Number(e.target.value))}
                className="w-full accent-sky-600 cursor-pointer"
              />
              <div className="flex justify-between text-xs text-stone-500 font-semibold">
                <span>2份</span>
                <span>4份</span>
                <span>6份</span>
                <span>8份</span>
                <span>10份</span>
              </div>
            </div>
          </div>

          {/* Right: Live symbolic representation */}
          <div className="lg:col-span-5 paper-card rounded-2xl p-5 flex flex-col justify-between space-y-4">
            {unequalDemo ? (
              <div className="rounded-2xl bg-rose-50 border-2 border-rose-200 p-5 text-center space-y-3 my-auto">
                <div className="text-4xl">🚫</div>
                <h4 className="text-lg font-black text-rose-700">这不是平均分！</h4>
                <p className="text-sm text-rose-800 leading-relaxed">
                  你看，每一块大小不一样（有大有小）！<br />
                  分数必须建立在<strong>「平均分」</strong>的基础上，所以现在<strong>不能</strong>写成 1/{expDen}！
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="text-center py-3 rounded-2xl bg-amber-50/70 border border-amber-100">
                  <div className="text-xs font-bold text-stone-500 mb-2">实时分数表达</div>
                  <div className="flex items-center justify-center gap-6">
                    <StackedFraction
                      numerator={expShaded.length}
                      denominator={expDen}
                      size="lg"
                      highlightNum
                      highlightDen
                    />
                    <div className="text-left space-y-1.5 text-sm">
                      <div className="font-bold text-amber-700">
                        ← 分子 = {expShaded.length}（涂了 {expShaded.length} 份）
                      </div>
                      <div className="font-bold text-stone-600">← 分数线（表示平均分）</div>
                      <div className="font-bold text-sky-700">
                        ← 分母 = {expDen}（平均分成 {expDen} 份）
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl bg-white border border-stone-200 p-4 space-y-2 text-sm">
                  <div>
                    <span className="font-bold text-stone-500">中文读作：</span>
                    <span className="text-lg font-black text-stone-800">
                      {fractionToChinese(expShaded.length, expDen)}
                    </span>
                  </div>
                  <p className="text-stone-600 leading-relaxed">
                    含义：把 1 个整体平均分成 <strong>{expDen}</strong> 份，涂色部分占了其中的{' '}
                    <strong>{expShaded.length}</strong> 份，也就是{' '}
                    <strong>{expShaded.length}</strong> 个 <strong>1/{expDen}</strong>。
                    {expShaded.length === expDen && (
                      <span className="text-emerald-700 font-bold">
                        {' '}
                        涂满全部啦！{expDen}/{expDen} = 1 整块！
                      </span>
                    )}
                  </p>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setExpShaded([])}
              className="touch-btn w-full py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-sm inline-flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" /> 清空涂色重新涂
            </button>
          </div>
        </div>
      )}

      {/* === TAB 2: COMPARE === */}
      {labTab === 'compare' && (
        <div className="paper-card rounded-2xl p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setCmpLNum(1);
                  setCmpLDen(3);
                  setCmpRNum(1);
                  setCmpRDen(5);
                }}
                className="px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-xs font-bold text-amber-900"
              >
                经典对比：1/3 vs 1/5
              </button>
              <button
                type="button"
                onClick={() => {
                  setCmpLNum(1);
                  setCmpLDen(4);
                  setCmpRNum(1);
                  setCmpRDen(8);
                }}
                className="px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-xs font-bold text-amber-900"
              >
                经典对比：1/4 vs 1/8
              </button>
              <button
                type="button"
                onClick={() => {
                  setCmpLNum(2);
                  setCmpLDen(6);
                  setCmpRNum(5);
                  setCmpRDen(6);
                }}
                className="px-3 py-1.5 rounded-lg bg-sky-50 border border-sky-200 text-xs font-bold text-sky-900"
              >
                同分母：2/6 vs 5/6
              </button>
            </div>

            <button
              type="button"
              onClick={() => setOverlayCompare((v) => !v)}
              className={`touch-btn px-4 py-2 rounded-xl text-sm font-extrabold inline-flex items-center gap-1.5 shadow-sm transition ${
                overlayCompare
                  ? 'bg-emerald-600 text-white'
                  : 'bg-amber-500 hover:bg-amber-600 text-white animate-guide-pulse'
              }`}
            >
              <Layers className="w-4 h-4" />
              {overlayCompare ? '✓ 已展开上下重叠对齐比较' : '上下重叠对齐比较！'}
            </button>
          </div>

          {/* Side-by-side interactive cards */}
          <div className="grid grid-cols-1 md:grid-cols-11 gap-4 items-center">
            {/* Left Fraction */}
            <div className="md:col-span-5 rounded-2xl bg-amber-50/50 border border-amber-200 p-4 flex flex-col items-center space-y-3">
              <div className="font-bold text-amber-900">
                左边：<StackedFraction numerator={cmpLNum} denominator={cmpLDen} size="md" highlightNum />
              </div>
              <FractionSvg
                shape={shape}
                denominator={cmpLDen}
                shadedCount={cmpLNum}
                size={165}
                primaryColor="#F59E0B"
              />
              <div className="w-full space-y-2 text-xs font-bold text-stone-600">
                <label className="flex items-center justify-between gap-2">
                  <span>分母 ({cmpLDen})</span>
                  <input
                    type="range"
                    min={2}
                    max={10}
                    value={cmpLDen}
                    onChange={(e) => {
                      const d = Number(e.target.value);
                      setCmpLDen(d);
                      if (cmpLNum > d) setCmpLNum(d);
                    }}
                    className="w-40 accent-amber-500"
                  />
                </label>
                <label className="flex items-center justify-between gap-2">
                  <span>分子 ({cmpLNum})</span>
                  <input
                    type="range"
                    min={1}
                    max={cmpLDen}
                    value={cmpLNum}
                    onChange={(e) => setCmpLNum(Number(e.target.value))}
                    className="w-40 accent-amber-500"
                  />
                </label>
              </div>
            </div>

            {/* Center comparison badge */}
            <div className="md:col-span-1 flex flex-col items-center justify-center">
              <div className="w-14 h-14 rounded-2xl bg-stone-900 text-white text-3xl font-black flex items-center justify-center shadow-md">
                {cmpSymbol}
              </div>
            </div>

            {/* Right Fraction */}
            <div className="md:col-span-5 rounded-2xl bg-sky-50/50 border border-sky-200 p-4 flex flex-col items-center space-y-3">
              <div className="font-bold text-sky-900">
                右边：<StackedFraction numerator={cmpRNum} denominator={cmpRDen} size="md" highlightDen />
              </div>
              <FractionSvg
                shape={shape}
                denominator={cmpRDen}
                shadedCount={cmpRNum}
                size={165}
                primaryColor="#0EA5E9"
              />
              <div className="w-full space-y-2 text-xs font-bold text-stone-600">
                <label className="flex items-center justify-between gap-2">
                  <span>分母 ({cmpRDen})</span>
                  <input
                    type="range"
                    min={2}
                    max={10}
                    value={cmpRDen}
                    onChange={(e) => {
                      const d = Number(e.target.value);
                      setCmpRDen(d);
                      if (cmpRNum > d) setCmpRNum(d);
                    }}
                    className="w-40 accent-sky-500"
                  />
                </label>
                <label className="flex items-center justify-between gap-2">
                  <span>分子 ({cmpRNum})</span>
                  <input
                    type="range"
                    min={1}
                    max={cmpRDen}
                    value={cmpRNum}
                    onChange={(e) => setCmpRNum(Number(e.target.value))}
                    className="w-40 accent-sky-500"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Aligned Overlap Visual Proof */}
          {overlayCompare && (
            <div className="rounded-2xl bg-emerald-50/80 border-2 border-emerald-300 p-4 space-y-3 animate-pop">
              <div className="font-extrabold text-emerald-900 text-sm">
                📏 上下紧贴对齐！一眼看清谁更长：
              </div>
              <div className="space-y-2 max-w-xl mx-auto">
                <div className="flex items-center gap-3">
                  <span className="w-12 text-right font-black text-amber-700">
                    {cmpLNum}/{cmpLDen}
                  </span>
                  <div className="flex-1 h-9 rounded-lg border-2 border-stone-500 bg-white overflow-hidden flex">
                    <div
                      className="h-full bg-amber-400 transition-all duration-500 border-r-2 border-stone-700"
                      style={{ width: `${(cmpLNum / cmpLDen) * 100}%` }}
                    />
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="w-12 text-right font-black text-sky-700">
                    {cmpRNum}/{cmpRDen}
                  </span>
                  <div className="flex-1 h-9 rounded-lg border-2 border-stone-500 bg-white overflow-hidden flex">
                    <div
                      className="h-full bg-sky-400 transition-all duration-500 border-r-2 border-stone-700"
                      style={{ width: `${(cmpRNum / cmpRDen) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
              <p className="text-center text-sm font-bold text-emerald-900">
                结论：{cmpLNum}/{cmpLDen} {cmpSymbol} {cmpRNum}/{cmpRDen}！
                {cmpLNum === cmpRNum && cmpLDen !== cmpRDen && (
                  <span>（分子相同时，分得份数越少，每一小份越长！）</span>
                )}
                {cmpLDen === cmpRDen && cmpLNum !== cmpRNum && (
                  <span>（分母相同时，涂的份数越多，分数越大！）</span>
                )}
              </p>
            </div>
          )}
        </div>
      )}

      {/* === TAB 3: ARITHMETIC === */}
      {labTab === 'arithmetic' && (
        <div className="paper-card rounded-2xl p-5 space-y-5">
          {/* Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-sky-50/60 p-3.5 rounded-xl border border-sky-200">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setArithOp('+');
                  setArithFromWhole(false);
                  setArithDen(8);
                  setArithN1(2);
                  setArithN2(3);
                  setArithCombined(false);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                  arithOp === '+' && !arithFromWhole
                    ? 'bg-sky-600 text-white border-sky-700'
                    : 'bg-white text-stone-700 border-stone-200'
                }`}
              >
                同分母加法
              </button>
              <button
                type="button"
                onClick={() => {
                  setArithOp('-');
                  setArithFromWhole(false);
                  setArithDen(7);
                  setArithN1(5);
                  setArithN2(2);
                  setArithCombined(false);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                  arithOp === '-' && !arithFromWhole
                    ? 'bg-sky-600 text-white border-sky-700'
                    : 'bg-white text-stone-700 border-stone-200'
                }`}
              >
                同分母减法
              </button>
              <button
                type="button"
                onClick={() => {
                  setArithOp('-');
                  setArithFromWhole(true);
                  setArithDen(8);
                  setArithN1(8);
                  setArithN2(5);
                  setArithCombined(false);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                  arithFromWhole
                    ? 'bg-rose-600 text-white border-rose-700'
                    : 'bg-white text-stone-700 border-stone-200'
                }`}
              >
                ⭐ 1 减几分之几
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-stone-700">
              <label className="flex items-center gap-1.5">
                分母:
                <select
                  value={arithDen}
                  onChange={(e) => {
                    const d = Number(e.target.value);
                    setArithDen(d);
                    setArithN1(arithFromWhole ? d : Math.min(arithN1, d - 1));
                    setArithN2(Math.min(arithN2, d - 1));
                    setArithCombined(false);
                  }}
                  className="px-2 py-1 rounded-lg border border-stone-300 bg-white"
                >
                  {[3, 4, 5, 6, 7, 8, 9, 10].map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </label>

              {!arithFromWhole && (
                <label className="flex items-center gap-1.5">
                  第1个分子:
                  <input
                    type="number"
                    min={1}
                    max={arithOp === '+' ? arithDen - 1 : arithDen}
                    value={effectiveN1}
                    onChange={(e) => {
                      setArithN1(Math.max(1, Math.min(arithDen, Number(e.target.value) || 1)));
                      setArithCombined(false);
                    }}
                    className="w-14 px-2 py-1 rounded-lg border border-stone-300 bg-white text-center"
                  />
                </label>
              )}

              <label className="flex items-center gap-1.5">
                第2个分子:
                <input
                  type="number"
                  min={1}
                  max={arithOp === '+' ? Math.max(1, arithDen - effectiveN1) : effectiveN1}
                  value={effectiveN2}
                  onChange={(e) => {
                    setArithN2(Math.max(1, Math.min(arithDen, Number(e.target.value) || 1)));
                    setArithCombined(false);
                  }}
                  className="w-14 px-2 py-1 rounded-lg border border-stone-300 bg-white text-center"
                />
              </label>
            </div>
          </div>

          {/* Visual Equation Stage */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center text-center">
            <div className="rounded-2xl bg-amber-50/60 border border-amber-200 p-4 flex flex-col items-center space-y-2">
              <div className="text-sm font-black text-amber-900">
                {arithFromWhole ? (
                  arithCombined ? (
                    <>
                      1 变身成 <StackedFraction numerator={arithDen} denominator={arithDen} size="sm" />
                    </>
                  ) : (
                    '1（一整个）'
                  )
                ) : (
                  <StackedFraction numerator={effectiveN1} denominator={arithDen} size="md" highlightNum />
                )}
              </div>
              <FractionSvg
                shape={shape}
                denominator={arithDen}
                shadedCount={effectiveN1}
                size={150}
                primaryColor="#F59E0B"
              />
            </div>

            <div className="flex flex-col items-center justify-center space-y-3">
              <div className="text-3xl font-black text-stone-700">
                {arithOp === '+' ? '＋ 加上' : '－ 拿走'}{' '}
                <StackedFraction numerator={effectiveN2} denominator={arithDen} size="md" highlightDen />
              </div>
              <button
                type="button"
                onClick={() => setArithCombined(true)}
                className={`touch-btn px-5 py-3 rounded-xl font-extrabold text-sm inline-flex items-center gap-2 shadow-md ${
                  arithCombined
                    ? 'bg-emerald-600 text-white'
                    : 'bg-amber-500 hover:bg-amber-600 text-white animate-guide-pulse'
                }`}
              >
                <Play className="w-4 h-4 fill-current" />
                {arithFromWhole
                  ? `把 1 切成 ${arithDen}/${arithDen} 再拿走 ${effectiveN2} 块`
                  : arithOp === '+'
                    ? '开始拼合演示！'
                    : '开始拿走演示！'}
              </button>
            </div>

            <div className="rounded-2xl bg-emerald-50/70 border-2 border-emerald-200 p-4 flex flex-col items-center space-y-2">
              <div className="text-sm font-black text-emerald-900">
                结果：
                {arithCombined ? (
                  <StackedFraction numerator={arithResultNum} denominator={arithDen} size="md" />
                ) : (
                  <span className="text-stone-400">点击中间按钮揭晓</span>
                )}
              </div>
              {arithCombined ? (
                <div className="animate-pop">
                  <FractionSvg
                    shape={shape}
                    denominator={arithDen}
                    shadedIndices={
                      arithOp === '+'
                        ? Array.from({ length: effectiveN1 }, (_, i) => i)
                        : Array.from({ length: effectiveN1 }, (_, i) => i)
                    }
                    secondaryIndices={
                      arithOp === '+'
                        ? Array.from({ length: effectiveN2 }, (_, i) => effectiveN1 + i)
                        : []
                    }
                    crossedIndices={
                      arithOp === '-'
                        ? Array.from({ length: effectiveN2 }, (_, i) => effectiveN1 - 1 - i)
                        : []
                    }
                    size={150}
                    primaryColor="#F59E0B"
                    secondaryColor="#0EA5E9"
                  />
                </div>
              ) : (
                <div className="w-[150px] h-[150px] rounded-full border-2 border-dashed border-emerald-300 flex items-center justify-center text-emerald-600/60 font-bold text-sm">
                  等待拼搭...
                </div>
              )}
            </div>
          </div>

          {arithCombined && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-center text-sm md:text-base font-bold text-stone-800 animate-pop">
              💡 算理总结：
              {arithFromWhole
                ? `1 - ${effectiveN2}/${arithDen} = ${arithDen}/${arithDen} - ${effectiveN2}/${arithDen} = ${arithResultNum}/${arithDen}`
                : `${effectiveN1}/${arithDen} ${arithOp} ${effectiveN2}/${arithDen} = ${arithResultNum}/${arithDen}`}
              （每一块的大小还是 1/{arithDen}，所以<span className="text-rose-600">分母不变</span>，只把分子{arithOp === '+' ? '相加' : '相减'}！）
            </div>
          )}
        </div>
      )}
    </div>
  );
};
