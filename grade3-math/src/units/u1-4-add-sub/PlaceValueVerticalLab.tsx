import React, { Suspense, lazy, useEffect, useState } from 'react';
import {
  ArrowRight,
  Box,
  CheckCircle2,
  LayoutGrid,
  RotateCcw,
  Sparkles,
  Volume2,
  Wand2,
} from 'lucide-react';
import type { GuidedTask, LabPreset } from '../../types/curriculum';
import { speakChinese } from '../../services/speech';

const PlaceValueBlocks3D = lazy(() =>
  import('./PlaceValueBlocks3D').then((m) => ({ default: m.PlaceValueBlocks3D }))
);

interface PlaceValueVerticalLabProps {
  guidedTasks: GuidedTask[];
  completedTaskIds: string[];
  onCompleteTask: (taskId: string) => void;
  externalPreset?: LabPreset | null;
}

type OpType = '+' | '-';

interface LabStepState {
  phase: 'ones' | 'tens' | 'hundreds' | 'done';
  // Current working blocks in top row (for subtraction borrowing or addition carrying)
  aH: number;
  aT: number;
  aO: number;
  bH: number;
  bT: number;
  bO: number;
  // Vertical annotations
  carryToTens: boolean;
  carryToHundreds: boolean;
  carryToThousands: boolean;
  tensBorrowed: boolean;
  hundredsBorrowed: boolean;
  // Sub-actions within current column
  onesCarryMoved: boolean;
  tensCarryMoved: boolean;
  // For subtraction across zero: first borrow H->T, then T->O
  borrowedHForZero: boolean;
  borrowedForOnes: boolean;
  borrowedForTens: boolean;
  // Filled result digits
  resO: number | null;
  resT: number | null;
  resH: number | null;
  resTh: number | null;
  narration: string;
}

function initLabState(op: OpType, rawA: number, rawB: number): LabStepState {
  const a = Math.max(0, Math.min(999, Math.floor(rawA)));
  let b = Math.max(0, Math.min(999, Math.floor(rawB)));
  if (op === '-' && b > a) b = a;

  const aH = Math.floor(a / 100);
  const aT = Math.floor((a % 100) / 10);
  const aO = a % 10;
  const bH = Math.floor(b / 100);
  const bT = Math.floor((b % 100) / 10);
  const bO = b % 10;

  return {
    phase: 'ones',
    aH,
    aT,
    aO,
    bH,
    bT,
    bO,
    carryToTens: false,
    carryToHundreds: false,
    carryToThousands: false,
    tensBorrowed: false,
    hundredsBorrowed: false,
    onesCarryMoved: false,
    tensCarryMoved: false,
    borrowedHForZero: false,
    borrowedForOnes: false,
    borrowedForTens: false,
    resO: null,
    resT: null,
    resH: null,
    resTh: null,
    narration:
      op === '+'
        ? `先从个位算起：${aO} + ${bO} = ${aO + bO}。${
            aO + bO >= 10
              ? '满 10 个绿块啦！请点击把 10 个绿块合成 1 根十位蓝条。'
              : '不满 10，点击合并个位写下结果。'
          }`
        : `先从个位算起：上面有 ${aO} 个绿块，要拿走 ${bO} 个。${
            aO < bO
              ? aT === 0
                ? '不够减，而且十位是 0 没法借！先请百位帮忙借 1 块。'
                : '不够减！请向十位借 1 根蓝条拆成 10 个绿块。'
              : '够减！点击直接拿走个位积木。'
          }`,
  };
}

const QUICK_EXAMPLES: { label: string; op: OpType; a: number; b: number; tag: string }[] = [
  { label: '247 + 135', op: '+', a: 247, b: 135, tag: '一次进位' },
  { label: '368 + 275', op: '+', a: 368, b: 275, tag: '连续进位' },
  { label: '452 - 186', op: '-', a: 452, b: 186, tag: '连续退位' },
  { label: '304 - 168', op: '-', a: 304, b: 168, tag: '隔位 0 变 9' },
  { label: '500 - 237', op: '-', a: 500, b: 237, tag: '整百退位' },
];

export const PlaceValueVerticalLab: React.FC<PlaceValueVerticalLabProps> = ({
  guidedTasks,
  completedTaskIds,
  onCompleteTask,
  externalPreset,
}) => {
  const [mode, setMode] = useState<'guided' | 'free'>(externalPreset ? 'free' : 'guided');
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');
  const [activeTaskIdx, setActiveTaskIdx] = useState(0);

  const initialPreset =
    externalPreset?.unitId === 'u1-4-add-sub'
      ? externalPreset
      : guidedTasks[0]?.preset?.unitId === 'u1-4-add-sub'
        ? guidedTasks[0].preset
        : { unitId: 'u1-4-add-sub' as const, op: '-' as const, a: 304, b: 168 };

  const [op, setOp] = useState<OpType>(initialPreset.op);
  const [a, setA] = useState<number>(initialPreset.a);
  const [b, setB] = useState<number>(initialPreset.b);
  const [inputA, setInputA] = useState(String(initialPreset.a));
  const [inputB, setInputB] = useState(String(initialPreset.b));
  const [presetNote, setPresetNote] = useState<string | undefined>(initialPreset.note);
  const [state, setState] = useState<LabStepState>(() =>
    initLabState(initialPreset.op, initialPreset.a, initialPreset.b)
  );

  // Sync external preset (e.g. from Mistake Book "用教具演示这题")
  useEffect(() => {
    if (externalPreset && externalPreset.unitId === 'u1-4-add-sub') {
      setMode('free');
      setOp(externalPreset.op);
      setA(externalPreset.a);
      setB(externalPreset.b);
      setInputA(String(externalPreset.a));
      setInputB(String(externalPreset.b));
      setPresetNote(externalPreset.note);
      setState(initLabState(externalPreset.op, externalPreset.a, externalPreset.b));
    }
  }, [externalPreset]);

  // Switch guided task when user switches task or KP changes
  useEffect(() => {
    if (mode !== 'guided') return;
    const task = guidedTasks[activeTaskIdx] ?? guidedTasks[0];
    if (task && task.preset.unitId === 'u1-4-add-sub') {
      setOp(task.preset.op);
      setA(task.preset.a);
      setB(task.preset.b);
      setInputA(String(task.preset.a));
      setInputB(String(task.preset.b));
      setPresetNote(task.title);
      setState(initLabState(task.preset.op, task.preset.a, task.preset.b));
    }
  }, [mode, activeTaskIdx, guidedTasks]);

  const activeTask = guidedTasks[activeTaskIdx];

  const loadProblem = (nextOp: OpType, nextA: number, nextB: number, note?: string) => {
    const cleanA = Math.max(1, Math.min(999, Math.floor(nextA) || 0));
    let cleanB = Math.max(1, Math.min(999, Math.floor(nextB) || 0));
    if (nextOp === '-' && cleanB > cleanA) {
      cleanB = cleanA;
    }
    setOp(nextOp);
    setA(cleanA);
    setB(cleanB);
    setInputA(String(cleanA));
    setInputB(String(cleanB));
    setPresetNote(note);
    setState(initLabState(nextOp, cleanA, cleanB));
  };

  const applyCustomInput = () => {
    const numA = parseInt(inputA, 10);
    const numB = parseInt(inputB, 10);
    if (Number.isNaN(numA) || Number.isNaN(numB)) return;
    if (op === '-' && numB > numA) {
      loadProblem('-', numB, numA, '自动调整：被减数较大放上面');
      return;
    }
    loadProblem(op, numA, numB, '自由实验算式');
  };

  const markDoneIfGuided = () => {
    if (mode === 'guided' && activeTask) {
      onCompleteTask(activeTask.id);
    }
  };

  // === Primary Step Action Handler ===
  const handleAction = () => {
    if (state.phase === 'done') return;

    if (op === '+') {
      if (state.phase === 'ones') {
        const sumO = state.aO + state.bO;
        if (sumO >= 10 && !state.onesCarryMoved) {
          setState((s) => ({
            ...s,
            onesCarryMoved: true,
            carryToTens: true,
            resO: sumO % 10,
            phase: 'tens',
            narration: `个位 ${s.aO} + ${s.bO} = ${sumO}，把 10 个绿块合成 1 根蓝条送进十位（竖式标出小 1），个位留下 ${sumO % 10}！接下来算十位：${s.aT} + ${s.bT} + 进位 1 = ${s.aT + s.bT + 1}。`,
          }));
        } else {
          setState((s) => ({
            ...s,
            resO: sumO,
            phase: 'tens',
            narration: `个位 ${s.aO} + ${s.bO} = ${sumO}，不满 10，直接写 ${sumO}。接下来算十位：${s.aT} + ${s.bT} = ${s.aT + s.bT}。`,
          }));
        }
        return;
      }

      if (state.phase === 'tens') {
        const c1 = state.carryToTens ? 1 : 0;
        const sumT = state.aT + state.bT + c1;
        if (sumT >= 10) {
          setState((s) => ({
            ...s,
            tensCarryMoved: true,
            carryToHundreds: true,
            resT: sumT % 10,
            phase: 'hundreds',
            narration: `十位 ${s.aT} + ${s.bT}${c1 ? ' + 进位 1' : ''} = ${sumT}，满 10 根蓝条合成 1 块百位暖橙板送进百位！十位写 ${sumT % 10}。最后算百位！`,
          }));
        } else {
          setState((s) => ({
            ...s,
            resT: sumT,
            phase: 'hundreds',
            narration: `十位 ${s.aT} + ${s.bT}${c1 ? ' + 进位 1' : ''} = ${sumT}，写 ${sumT}。最后算百位！`,
          }));
        }
        return;
      }

      if (state.phase === 'hundreds') {
        const c2 = state.carryToHundreds ? 1 : 0;
        const sumH = state.aH + state.bH + c2;
        const resTh = sumH >= 10 ? Math.floor(sumH / 10) : null;
        const resH = sumH % 10;
        const total = a + b;
        markDoneIfGuided();
        setState((s) => ({
          ...s,
          carryToThousands: sumH >= 10,
          resH,
          resTh,
          phase: 'done',
          narration: `百位 ${s.aH} + ${s.bH}${c2 ? ' + 进位 1' : ''} = ${sumH}${
            sumH >= 10 ? '，满 10 进千位！' : '。'
          }算完啦！${a} + ${b} = ${total}。`,
        }));
        return;
      }
    }

    // === Subtraction Step Handler ===
    if (op === '-') {
      if (state.phase === 'ones') {
        if (state.aO < state.bO) {
          // Need borrow!
          if (state.aT === 0 && !state.borrowedHForZero) {
            // Across zero step 1: borrow 1 hundred -> 10 tens
            setState((s) => ({
              ...s,
              aH: s.aH - 1,
              aT: 10,
              hundredsBorrowed: true,
              borrowedHForZero: true,
              narration: `第一步：十位是 0，先向百位借 1 块大板拆成 10 根十位蓝条！（百位少 1 变 ${s.aH - 1}）。现在十位有 10 根了，再借 1 根给个位！`,
            }));
            return;
          }
          // Borrow 1 ten -> 10 ones
          setState((s) => ({
            ...s,
            aT: s.aT - 1,
            aO: s.aO + 10,
            tensBorrowed: true,
            borrowedForOnes: true,
            narration: `向十位借 1 根拆成 10 个绿块！个位现在有 ${s.aO + 10} 个，${
              s.borrowedHForZero
                ? `十位从 10 根借出 1 根后正好剩 9 根（这就是“0 上有点看作 9”！）`
                : `十位借出 1 根后还剩 ${s.aT - 1} 根。`
            }现在够减了，点击拿走 ${s.bO} 个绿块！`,
          }));
          return;
        }

        // Enough ones to subtract
        const diffO = state.aO - state.bO;
        setState((s) => ({
          ...s,
          resO: diffO,
          phase: 'tens',
          narration: `个位 ${s.aO} - ${s.bO} = ${diffO}！接下来算十位：十位现在还剩 ${s.aT} 根蓝条，要拿走 ${s.bT} 根。${
            s.aT < s.bT ? '不够减，请向百位借 1 块拆成 10 根蓝条！' : '够减，直接拿走！'
          }`,
        }));
        return;
      }

      if (state.phase === 'tens') {
        if (state.aT < state.bT) {
          setState((s) => ({
            ...s,
            aH: s.aH - 1,
            aT: s.aT + 10,
            hundredsBorrowed: true,
            borrowedForTens: true,
            narration: `向百位借 1 块拆成 10 根十位蓝条！百位打上退位点变 ${s.aH - 1}，十位现在有 ${s.aT + 10} 根，够减 ${s.bT} 根啦！`,
          }));
          return;
        }
        const diffT = state.aT - state.bT;
        setState((s) => ({
          ...s,
          resT: diffT,
          phase: 'hundreds',
          narration: `十位 ${s.aT} - ${s.bT} = ${diffT}！最后算百位：百位剩 ${s.aH} 块，拿走 ${s.bH} 块。`,
        }));
        return;
      }

      if (state.phase === 'hundreds') {
        const diffH = state.aH - state.bH;
        const total = a - b;
        markDoneIfGuided();
        setState((s) => ({
          ...s,
          resH: diffH,
          phase: 'done',
          narration: `百位 ${s.aH} - ${s.bH} = ${diffH}！全部算完啦：${a} - ${b} = ${total}。验算一下：${total} + ${b} = ${a}，完全正确！`,
        }));
      }
    }
  };

  // Compute current action button label
  const getActionButtonLabel = (): string => {
    if (state.phase === 'done') return '已完成演示';
    if (op === '+') {
      if (state.phase === 'ones') {
        return state.aO + state.bO >= 10
          ? `把 10 个绿块合成 1 根十位棒（${state.aO}+${state.bO}=${state.aO + state.bO}）`
          : `合并个位（${state.aO} + ${state.bO} = ${state.aO + state.bO}）`;
      }
      if (state.phase === 'tens') {
        const c1 = state.carryToTens ? 1 : 0;
        const sumT = state.aT + state.bT + c1;
        return sumT >= 10
          ? `把 10 根蓝条合成 1 块百位板（满十进一）`
          : `合并十位（${state.aT} + ${state.bT}${c1 ? ' + 1' : ''} = ${sumT}）`;
      }
      const c2 = state.carryToHundreds ? 1 : 0;
      const sumH = state.aH + state.bH + c2;
      return `合并百位并揭晓答案（${state.aH} + ${state.bH}${c2 ? ' + 1' : ''} = ${sumH}）`;
    } else {
      if (state.phase === 'ones') {
        if (state.aO < state.bO) {
          if (state.aT === 0 && !state.borrowedHForZero) {
            return '十位是 0！先向百位借 1 块拆成 10 根蓝条';
          }
          return '向十位借 1 根拆成 10 个绿块（借一当十）';
        }
        return `拿走 ${state.bO} 个绿块（${state.aO} - ${state.bO} = ${state.aO - state.bO}）`;
      }
      if (state.phase === 'tens') {
        if (state.aT < state.bT) {
          return '十位不够减！向百位借 1 块拆成 10 根蓝条';
        }
        return `拿走 ${state.bT} 根蓝条（${state.aT} - ${state.bT} = ${state.aT - state.bT}）`;
      }
      return `拿走 ${state.bH} 块百位板并验算（${state.aH} - ${state.bH} = ${state.aH - state.bH}）`;
    }
  };

  const origAH = Math.floor(a / 100);
  const origAT = Math.floor((a % 100) / 10);
  const origAO = a % 10;
  const origBH = Math.floor(b / 100);
  const origBT = Math.floor((b % 100) / 10);
  const origBO = b % 10;

  return (
    <div className="space-y-5">
      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl bg-amber-100/70 p-1 border border-amber-200">
          <button
            type="button"
            onClick={() => setMode('guided')}
            className={`touch-btn px-4 py-2 rounded-lg text-sm font-bold transition ${
              mode === 'guided'
                ? 'bg-white text-amber-900 shadow-sm'
                : 'text-amber-800/75 hover:text-amber-900'
            }`}
          >
            🎯 引导探索模式 ({guidedTasks.filter((t) => completedTaskIds.includes(t.id)).length}/{guidedTasks.length})
          </button>
          <button
            type="button"
            onClick={() => setMode('free')}
            className={`touch-btn px-4 py-2 rounded-lg text-sm font-bold transition flex items-center gap-1.5 ${
              mode === 'free'
                ? 'bg-white text-sky-900 shadow-sm'
                : 'text-amber-800/75 hover:text-amber-900'
            }`}
          >
            <Wand2 className="w-4 h-4" />
            自由实验 / 家长出题演示
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => speakChinese(state.narration)}
            className="touch-btn inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-stone-200 hover:bg-amber-50 text-sm font-medium text-stone-700"
          >
            <Volume2 className="w-4 h-4 text-amber-600" />
            朗读当前步
          </button>
          <button
            type="button"
            onClick={() => setState(initLabState(op, a, b))}
            className="touch-btn inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-stone-200 hover:bg-stone-50 text-sm font-medium text-stone-700"
          >
            <RotateCcw className="w-4 h-4" />
            重来一遍
          </button>
        </div>
      </div>

      {/* Mode Specific Control Bar */}
      {mode === 'guided' ? (
        <div className="paper-card rounded-2xl p-4 bg-gradient-to-r from-amber-50/80 to-orange-50/40">
          <div className="flex flex-wrap gap-2 mb-3">
            {guidedTasks.map((task, idx) => {
              const done = completedTaskIds.includes(task.id);
              const isActive = idx === activeTaskIdx;
              return (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => setActiveTaskIdx(idx)}
                  className={`touch-btn px-3.5 py-2 rounded-xl text-sm font-bold flex items-center gap-1.5 border transition ${
                    isActive
                      ? 'bg-amber-500 text-white border-amber-600 shadow-sm'
                      : done
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-white text-stone-700 border-stone-200 hover:border-amber-300'
                  }`}
                >
                  {done && <CheckCircle2 className="w-4 h-4" />}
                  {task.title}
                </button>
              );
            })}
          </div>
          {activeTask && (
            <p className="text-sm md:text-base text-stone-700 leading-relaxed">
              <span className="font-bold text-amber-800">动手任务：</span>
              {activeTask.instruction}
            </p>
          )}
        </div>
      ) : (
        <div className="paper-card rounded-2xl p-4 space-y-3 bg-sky-50/40 border-sky-200/80">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-sm font-bold text-sky-900">自定义算式：</span>
            <input
              type="number"
              min={1}
              max={999}
              value={inputA}
              onChange={(e) => setInputA(e.target.value)}
              aria-label="第一个数"
              className="w-24 px-3 py-2 rounded-xl border-2 border-sky-200 bg-white text-center text-lg font-bold focus:outline-none focus:border-sky-500"
            />
            <div className="inline-flex rounded-xl border border-sky-200 bg-white overflow-hidden">
              <button
                type="button"
                onClick={() => {
                  setOp('+');
                  loadProblem('+', parseInt(inputA, 10) || a, parseInt(inputB, 10) || b, '自由实验加法');
                }}
                className={`px-4 py-2 font-black text-lg ${
                  op === '+' ? 'bg-sky-500 text-white' : 'text-stone-600 hover:bg-sky-50'
                }`}
              >
                +
              </button>
              <button
                type="button"
                onClick={() => {
                  setOp('-');
                  const na = parseInt(inputA, 10) || a;
                  const nb = parseInt(inputB, 10) || b;
                  loadProblem('-', Math.max(na, nb), Math.min(na, nb), '自由实验减法');
                }}
                className={`px-4 py-2 font-black text-lg ${
                  op === '-' ? 'bg-sky-500 text-white' : 'text-stone-600 hover:bg-sky-50'
                }`}
              >
                -
              </button>
            </div>
            <input
              type="number"
              min={1}
              max={999}
              value={inputB}
              onChange={(e) => setInputB(e.target.value)}
              aria-label="第二个数"
              className="w-24 px-3 py-2 rounded-xl border-2 border-sky-200 bg-white text-center text-lg font-bold focus:outline-none focus:border-sky-500"
            />
            <button
              type="button"
              onClick={applyCustomInput}
              className="touch-btn px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm shadow-sm"
            >
              开始积木演示
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-stone-500">经典难点一键体验：</span>
            {QUICK_EXAMPLES.map((ex) => (
              <button
                key={ex.label}
                type="button"
                onClick={() => loadProblem(ex.op, ex.a, ex.b, ex.tag)}
                className="px-2.5 py-1 rounded-lg bg-white border border-stone-200 hover:border-sky-400 text-xs font-semibold text-stone-700"
              >
                {ex.label} <span className="text-sky-600">({ex.tag})</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main Split Workspace: Left = Place Value Blocks, Right = Synced Vertical Algorithm */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* LEFT: Concrete Place Value Manipulative Stage */}
        <div className="lg:col-span-8 paper-card rounded-2xl p-4 md:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 text-xs font-bold whitespace-nowrap shrink-0">
                具象积木台
              </span>
              <h4 className="font-bold text-stone-800">
                {a} {op} {b} {presetNote ? `· ${presetNote}` : ''}
              </h4>
            </div>
            <div className="flex items-center gap-2">
              <div className="inline-flex rounded-xl bg-stone-100 p-0.5 border border-stone-200">
                <button
                  type="button"
                  onClick={() => setViewMode('3d')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-extrabold inline-flex items-center gap-1 transition-colors ${
                    viewMode === '3d' ? 'bg-amber-500 text-white shadow-xs' : 'text-stone-600'
                  }`}
                >
                  <Box className="w-3.5 h-3.5" /> 3D 立体
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('2d')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-extrabold inline-flex items-center gap-1 transition-colors ${
                    viewMode === '2d' ? 'bg-stone-800 text-white shadow-xs' : 'text-stone-600'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" /> 2D 平面
                </button>
              </div>
            </div>
          </div>

          {viewMode === '3d' ? (
            <div className="space-y-2">
              <Suspense
                fallback={
                  <div className="h-[340px] rounded-2xl bg-amber-50/60 border border-amber-200 flex items-center justify-center font-bold text-amber-800">
                    正在加载 3D 十进制积木台...
                  </div>
                }
              >
                <PlaceValueBlocks3D
                  op={op}
                  phase={state.phase}
                  aH={state.aH}
                  aT={state.aT}
                  aO={state.aO}
                  bH={state.bH}
                  bT={state.bT}
                  bO={state.bO}
                  carryToTens={state.carryToTens}
                  carryToHundreds={state.carryToHundreds}
                  borrowedHForZero={state.borrowedHForZero}
                  borrowedForOnes={state.borrowedForOnes}
                  borrowedForTens={state.borrowedForTens}
                  origAT={origAT}
                  origAO={origAO}
                />
              </Suspense>
              {op === '-' && state.borrowedHForZero && state.aT === 9 && (
                <div className="px-3.5 py-2 rounded-xl bg-rose-100 text-rose-800 text-xs font-black text-center animate-pop">
                  ⭐ 观察十位蓝色长条：从百位拆来 10 根，又分走 1 根给个位，现在正好剩 9 根（“0 上有点看作 9”）！
                </div>
              )}
            </div>
          ) : (
          /* 3-Column 2D Place Value Board */
          <div className="grid grid-cols-3 gap-3">
            {/* HUNDREDS COLUMN */}
            <div
              className={`rounded-2xl p-3 border-2 transition ${
                state.phase === 'hundreds'
                  ? 'border-amber-400 bg-amber-50/70 shadow-sm'
                  : 'border-amber-100 bg-amber-50/25'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-extrabold text-amber-800 text-sm">百位 (100)</span>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-200/70 text-amber-900">
                  {state.aH} 块
                </span>
              </div>
              <div className="min-h-[110px] flex flex-wrap content-start gap-1.5">
                {Array.from({ length: state.aH }).map((_, i) => {
                  const crossed =
                    op === '-' && state.phase === 'done' && i >= state.aH - state.bH;
                  return (
                    <div
                      key={`ah-${i}`}
                      className={`w-9 h-9 rounded-md border-2 border-amber-500 bg-amber-300/80 grid grid-cols-3 gap-[1px] p-[2px] relative transition ${
                        crossed ? 'opacity-30 scale-90' : ''
                      }`}
                    >
                      {Array.from({ length: 9 }).map((__, k) => (
                        <span key={k} className="bg-amber-500/40 rounded-[1px]" />
                      ))}
                      {crossed && (
                        <span className="absolute inset-0 flex items-center justify-center text-rose-600 font-black text-xl">
                          ×
                        </span>
                      )}
                    </div>
                  );
                })}
                {op === '+' && state.carryToHundreds && (
                  <div
                    className="w-9 h-9 rounded-md border-2 border-rose-500 bg-rose-100 flex items-center justify-center text-xs font-black text-rose-600 animate-pop"
                    title="由十位满十进上来的 1 块百位板"
                  >
                    +1百
                  </div>
                )}
              </div>
              {/* Second operand row */}
              <div className="mt-2 pt-2 border-t border-dashed border-amber-200">
                <div className="text-[11px] font-bold text-stone-500 mb-1">
                  {op === '+' ? `加上 ${state.bH} 块` : `要拿走 ${state.bH} 块`}
                </div>
                {op === '+' && (
                  <div className="flex flex-wrap gap-1">
                    {Array.from({ length: state.bH }).map((_, i) => (
                      <div
                        key={`bh-${i}`}
                        className="w-6 h-6 rounded border border-amber-500 bg-amber-200/80"
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* TENS COLUMN */}
            <div
              className={`rounded-2xl p-3 border-2 transition ${
                state.phase === 'tens' || (op === '-' && state.borrowedHForZero && state.phase === 'ones')
                  ? 'border-sky-400 bg-sky-50/80 shadow-sm'
                  : 'border-sky-100 bg-sky-50/25'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-extrabold text-sky-800 text-sm">十位 (10)</span>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-sky-200/70 text-sky-900">
                  {state.aT} 根
                </span>
              </div>
              {op === '-' && state.borrowedHForZero && state.aT === 9 && (
                <div className="mb-1.5 px-2 py-0.5 rounded-md bg-rose-100 text-rose-700 text-[11px] font-extrabold animate-pop">
                  0 上有点看作 9！
                </div>
              )}
              <div className="min-h-[110px] flex flex-wrap content-start gap-1.5">
                {Array.from({ length: state.aT }).map((_, i) => {
                  const isBorrowedNew =
                    op === '-' &&
                    ((state.borrowedHForZero && i >= 0) ||
                      (state.borrowedForTens && i >= origAT));
                  const crossed =
                    op === '-' &&
                    (state.phase === 'hundreds' || state.phase === 'done') &&
                    i >= state.aT - state.bT;
                  return (
                    <div
                      key={`at-${i}`}
                      className={`w-3 h-11 rounded-sm border relative transition ${
                        isBorrowedNew
                          ? 'border-sky-600 bg-sky-300 border-dashed animate-pop'
                          : 'border-sky-500 bg-sky-400/85'
                      } ${crossed ? 'opacity-30' : ''}`}
                    >
                      {crossed && (
                        <span className="absolute inset-0 flex items-center justify-center text-rose-600 font-black text-sm">
                          ×
                        </span>
                      )}
                    </div>
                  );
                })}
                {op === '+' && state.carryToTens && (
                  <div
                    className="h-11 px-1 rounded-sm border-2 border-rose-500 bg-rose-100 flex items-center justify-center text-[10px] font-black text-rose-600 animate-pop"
                    title="由个位满十进上来的 1 根十位棒"
                  >
                    +1十
                  </div>
                )}
                {state.aT === 0 && !(op === '+' && state.carryToTens) && (
                  <div className="text-xs text-stone-400 italic self-center mx-auto">
                    空空如也 (0)
                  </div>
                )}
              </div>
              <div className="mt-2 pt-2 border-t border-dashed border-sky-200">
                <div className="text-[11px] font-bold text-stone-500 mb-1">
                  {op === '+' ? `加上 ${state.bT} 根` : `要拿走 ${state.bT} 根`}
                </div>
                {op === '+' && (
                  <div className="flex flex-wrap gap-1">
                    {Array.from({ length: state.bT }).map((_, i) => (
                      <div
                        key={`bt-${i}`}
                        className="w-2.5 h-7 rounded-sm border border-sky-500 bg-sky-200"
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* ONES COLUMN */}
            <div
              className={`rounded-2xl p-3 border-2 transition ${
                state.phase === 'ones'
                  ? 'border-emerald-400 bg-emerald-50/80 shadow-sm'
                  : 'border-emerald-100 bg-emerald-50/25'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-extrabold text-emerald-800 text-sm">个位 (1)</span>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-200/70 text-emerald-900">
                  {state.aO} 个
                </span>
              </div>
              <div className="min-h-[110px] flex flex-wrap content-start gap-1.5">
                {Array.from({ length: state.aO }).map((_, i) => {
                  const isBorrowedExtra = op === '-' && state.borrowedForOnes && i >= origAO;
                  const crossed =
                    op === '-' && state.phase !== 'ones' && i >= state.aO - state.bO;
                  return (
                    <div
                      key={`ao-${i}`}
                      className={`w-4 h-4 rounded-[4px] border relative transition ${
                        isBorrowedExtra
                          ? 'border-emerald-700 bg-emerald-300 border-dashed animate-pop'
                          : 'border-emerald-600 bg-emerald-400'
                      } ${crossed ? 'opacity-30' : ''}`}
                    >
                      {crossed && (
                        <span className="absolute -inset-1 flex items-center justify-center text-rose-600 font-black text-xs">
                          ×
                        </span>
                      )}
                    </div>
                  );
                })}
                {state.aO === 0 && (
                  <div className="text-xs text-stone-400 italic self-center mx-auto">0 个</div>
                )}
              </div>
              <div className="mt-2 pt-2 border-t border-dashed border-emerald-200">
                <div className="text-[11px] font-bold text-stone-500 mb-1">
                  {op === '+' ? `加上 ${state.bO} 个` : `要拿走 ${state.bO} 个`}
                </div>
                {op === '+' && (
                  <div className="flex flex-wrap gap-1">
                    {Array.from({ length: state.bO }).map((_, i) => (
                      <div
                        key={`bo-${i}`}
                        className="w-3.5 h-3.5 rounded-[3px] border border-emerald-600 bg-emerald-200"
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
          )}

          {/* Interactive Narration + Action Button */}
          <div className="rounded-2xl bg-amber-50/90 border border-amber-200 p-4 space-y-3">
            <p className="text-sm md:text-base font-medium text-stone-800 leading-relaxed">
              💡 {state.narration}
            </p>
            {state.phase !== 'done' ? (
              <button
                type="button"
                onClick={handleAction}
                className="touch-btn w-full md:w-auto px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-sm md:text-base shadow-md inline-flex items-center justify-center gap-2 animate-guide-pulse"
              >
                {getActionButtonLabel()}
                <ArrowRight className="w-5 h-5" />
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-100 text-emerald-900 font-extrabold text-sm">
                  <Sparkles className="w-4 h-4 text-emerald-600" />
                  演示完成：{a} {op} {b} = {op === '+' ? a + b : a - b}
                </div>
                {mode === 'guided' && activeTask && (
                  <span className="text-sm font-semibold text-emerald-800">
                    {activeTask.completionTip}
                  </span>
                )}
                {mode === 'guided' && activeTaskIdx < guidedTasks.length - 1 && (
                  <button
                    type="button"
                    onClick={() => setActiveTaskIdx((i) => i + 1)}
                    className="touch-btn px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm inline-flex items-center gap-1"
                  >
                    下一个任务 <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: Synchronized Standard Vertical Calculation */}
        <div className="lg:col-span-4 paper-card rounded-2xl p-5 flex flex-col justify-between bg-white">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="px-2.5 py-1 rounded-lg bg-stone-100 text-stone-700 text-xs font-bold">
                同步标准竖式
              </span>
              <span className="text-xs font-semibold text-stone-400">
                {state.phase === 'ones'
                  ? '第 1 步：算个位'
                  : state.phase === 'tens'
                    ? '第 2 步：算十位'
                    : state.phase === 'hundreds'
                      ? '第 3 步：算百位'
                      : '完成！'}
              </span>
            </div>

            {/* Vertical grid */}
            <div className="mx-auto max-w-[230px] font-mono select-none py-4">
              {/* Place header */}
              <div className="grid grid-cols-4 text-center text-xs font-sans font-bold mb-2">
                <span className="text-purple-500">{state.resTh ? '千' : ''}</span>
                <span className="text-amber-600">百</span>
                <span className="text-sky-600">十</span>
                <span className="text-emerald-600">个</span>
              </div>

              {/* Borrow dots row (for subtraction) */}
              <div className="grid grid-cols-4 text-center h-6 items-end">
                <span />
                <span className="text-rose-500 font-black text-lg leading-none">
                  {state.hundredsBorrowed ? '·' : ''}
                </span>
                <span className="text-rose-500 font-black text-lg leading-none">
                  {state.tensBorrowed ? '·' : ''}
                </span>
                <span />
              </div>

              {/* Top operand A */}
              <div className="grid grid-cols-4 text-center text-4xl font-extrabold tracking-wider">
                <span />
                <span
                  className={
                    state.phase === 'hundreds'
                      ? 'text-amber-600 bg-amber-100 rounded-lg'
                      : 'text-stone-800'
                  }
                >
                  {origAH > 0 ? origAH : ''}
                </span>
                <span
                  className={
                    state.phase === 'tens'
                      ? 'text-sky-600 bg-sky-100 rounded-lg'
                      : 'text-stone-800'
                  }
                >
                  {a >= 10 ? origAT : ''}
                </span>
                <span
                  className={
                    state.phase === 'ones'
                      ? 'text-emerald-600 bg-emerald-100 rounded-lg'
                      : 'text-stone-800'
                  }
                >
                  {origAO}
                </span>
              </div>

              {/* Bottom operand B + carry annotations */}
              <div className="grid grid-cols-4 text-center text-4xl font-extrabold tracking-wider mt-1 relative">
                <span className="text-stone-500 text-3xl flex items-center justify-center">
                  {op}
                </span>
                <span className="relative text-stone-800">
                  {origBH > 0 ? origBH : ''}
                  {state.carryToHundreds && (
                    <span className="absolute -bottom-1 -right-0.5 text-sm font-black text-rose-500 animate-pop">
                      1
                    </span>
                  )}
                </span>
                <span className="relative text-stone-800">
                  {b >= 10 ? origBT : ''}
                  {state.carryToTens && (
                    <span className="absolute -bottom-1 -right-0.5 text-sm font-black text-rose-500 animate-pop">
                      1
                    </span>
                  )}
                </span>
                <span className="text-stone-800">{origBO}</span>
              </div>

              {/* Divider */}
              <div className="border-t-4 border-stone-800 my-2.5 rounded-full" />

              {/* Result digits */}
              <div className="grid grid-cols-4 text-center text-4xl font-black tracking-wider min-h-[46px]">
                <span className="text-purple-600 animate-pop">
                  {state.resTh !== null ? state.resTh : ''}
                </span>
                <span className="text-amber-600 animate-pop">
                  {state.resH !== null
                    ? state.resH === 0 && !state.resTh && (op === '+' ? a + b : a - b) < 100
                      ? ''
                      : state.resH
                    : ''}
                </span>
                <span className="text-sky-600 animate-pop">
                  {state.resT !== null
                    ? state.resT === 0 &&
                      state.resH === 0 &&
                      !state.resTh &&
                      (op === '+' ? a + b : a - b) < 10
                      ? ''
                      : state.resT
                    : ''}
                </span>
                <span className="text-emerald-600 animate-pop">
                  {state.resO !== null ? state.resO : ''}
                </span>
              </div>
            </div>
          </div>

          {/* Step-by-step live formula legend */}
          <div className="rounded-xl bg-stone-50 border border-stone-200 p-3 text-xs text-stone-600 space-y-1.5">
            <div className="font-bold text-stone-800">竖式小口诀：</div>
            {op === '+' ? (
              <>
                <p>• 红色小 <strong className="text-rose-600">1</strong> = 后一位满十送过来的进位</p>
                <p>• 相同数位对齐，从个位一直加到最高位</p>
              </>
            ) : (
              <>
                <p>• 头顶红点 <strong className="text-rose-600">·</strong> = 借出 1，算自己前要先减 1</p>
                <p>• 十位 <strong className="text-rose-600">0 上有点看作 9</strong>，百位别忘少 1</p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
