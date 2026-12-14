import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Box, Grid, LayoutGrid } from 'lucide-react';
import type { GuidedTask, LabPreset } from '../../types/curriculum';
import { LabModeHeader } from '../../components/labs/LabModeHeader';

const AreaPerimeter3D = lazy(() =>
  import('../../components/three/AreaPerimeter3D').then((m) => ({ default: m.AreaPerimeter3D }))
);

interface AreaTileLabProps {
  guidedTasks: GuidedTask[];
  completedTaskIds: string[];
  onCompleteTask: (taskId: string) => void;
  externalPreset?: LabPreset | null;
}

const SAME_PERI_RECTS = [
  { w: 7, h: 1, label: '长7 宽1（细长条）' },
  { w: 6, h: 2, label: '长6 宽2' },
  { w: 5, h: 3, label: '长5 宽3' },
  { w: 4, h: 4, label: '边长4（正方形）' },
];

export const AreaTileLab: React.FC<AreaTileLabProps> = ({
  guidedTasks,
  completedTaskIds,
  onCompleteTask,
  externalPreset,
}) => {
  const [mode, setMode] = useState<'guided' | 'free'>(externalPreset ? 'free' : 'guided');
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');
  const [activeTaskIdx, setActiveTaskIdx] = useState(0);

  const initP =
    externalPreset?.unitId === 'u2-5-area'
      ? externalPreset
      : guidedTasks[0]?.preset?.unitId === 'u2-5-area'
        ? guidedTasks[0].preset
        : { unitId: 'u2-5-area' as const, mode: 'tiles' as const, width: 5, height: 3 };

  const [tab, setTab] = useState<'tiles' | 'compare' | 'units'>(initP.mode ?? 'tiles');
  const [width, setWidth] = useState(initP.width);
  const [height, setHeight] = useState(initP.height);
  const [filledRows, setFilledRows] = useState(externalPreset ? initP.height : 0);
  const [compareIdx, setCompareIdx] = useState(0);
  const [compareClicked, setCompareClicked] = useState(false);
  const [unitsVerified, setUnitsVerified] = useState(false);

  const onCompleteRef = useRef(onCompleteTask);
  onCompleteRef.current = onCompleteTask;

  useEffect(() => {
    if (externalPreset && externalPreset.unitId === 'u2-5-area') {
      setMode('free');
      setTab(externalPreset.mode ?? 'tiles');
      setWidth(externalPreset.width);
      setHeight(externalPreset.height);
      setFilledRows(externalPreset.height);
    }
  }, [externalPreset]);

  useEffect(() => {
    if (mode !== 'guided') return;
    const t = guidedTasks[activeTaskIdx] ?? guidedTasks[0];
    if (t && t.preset.unitId === 'u2-5-area') {
      setTab(t.preset.mode ?? 'tiles');
      setWidth(t.preset.width);
      setHeight(t.preset.height);
      setFilledRows(0);
      setCompareClicked(false);
      setUnitsVerified(false);
    }
  }, [mode, activeTaskIdx, guidedTasks]);

  const activeTask = guidedTasks[activeTaskIdx];
  useEffect(() => {
    if (mode !== 'guided' || !activeTask || completedTaskIds.includes(activeTask.id)) return;
    if (tab === 'tiles' && filledRows >= height) onCompleteRef.current(activeTask.id);
    if (tab === 'compare' && compareClicked) onCompleteRef.current(activeTask.id);
    if (tab === 'units' && unitsVerified) onCompleteRef.current(activeTask.id);
  }, [mode, activeTask, completedTaskIds, tab, filledRows, height, compareClicked, unitsVerified]);

  const animateFill = () => {
    setFilledRows(1);
    let r = 1;
    const timer = window.setInterval(() => {
      r++;
      setFilledRows(Math.min(height, r));
      if (r >= height) window.clearInterval(timer);
    }, 260);
  };

  const area = width * height;
  const peri = (width + height) * 2;

  const narration =
    tab === 'tiles'
      ? `长 ${width} 厘米，每行正好铺 ${width} 块 1 平方厘米小方砖；宽 ${height} 厘米，一共铺 ${height} 行。面积 = ${width} × ${height} = ${area} 平方厘米！`
      : tab === 'compare'
        ? `看！无论长 7 宽 1 还是边长 4 的正方形，周长都是 16 米，但正方形面积 16 平方米最大，细长条只有 7 平方米！`
        : `1 分米 = 10 厘米，所以 1 平方分米里每行摆 10 块、摆 10 行，10 × 10 = 100 平方厘米！`;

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
            { id: 'tiles', label: '🟩 铺砖推面积公式' },
            { id: 'compare', label: '⚖️ 周长相等面积大对比' },
            { id: 'units', label: '💯 1dm² = 100cm² 百格图' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as 'tiles' | 'compare' | 'units')}
              className={`touch-btn px-4 py-2 rounded-xl text-sm font-bold border ${
                tab === t.id ? 'bg-sky-600 text-white border-sky-700' : 'bg-white text-stone-700 border-stone-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      {tab === 'tiles' && (
        <div className="paper-card rounded-2xl p-5 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-3 block space-y-1">
              <div className="flex justify-between text-xs font-extrabold text-emerald-900">
                <span>长（每行摆几块）：</span>
                <span>{width} 厘米</span>
              </div>
              <input
                type="range"
                min={2}
                max={9}
                value={width}
                onChange={(e) => {
                  setWidth(Number(e.target.value));
                  setFilledRows(0);
                }}
                className="w-full accent-emerald-600"
              />
            </label>
            <label className="rounded-xl bg-sky-50/70 border border-sky-200 p-3 block space-y-1">
              <div className="flex justify-between text-xs font-extrabold text-sky-900">
                <span>宽（一共摆几行）：</span>
                <span>{height} 厘米</span>
              </div>
              <input
                type="range"
                min={2}
                max={6}
                value={height}
                onChange={(e) => {
                  setHeight(Number(e.target.value));
                  setFilledRows(0);
                }}
                className="w-full accent-sky-600"
              />
            </label>
          </div>

          <div className="flex flex-col items-center space-y-4 rounded-2xl bg-[#FFFDF7] border-2 border-[#EAE2D3] p-4 md:p-5">
            <div className="w-full flex justify-end">
              <div className="inline-flex rounded-xl bg-stone-100 p-0.5 border border-stone-200">
                <button
                  type="button"
                  onClick={() => setViewMode('3d')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-extrabold inline-flex items-center gap-1 transition-colors ${
                    viewMode === '3d' ? 'bg-emerald-600 text-white shadow-xs' : 'text-stone-600'
                  }`}
                >
                  <Box className="w-3.5 h-3.5" /> 3D 铺砖沙盘
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('2d')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-extrabold inline-flex items-center gap-1 transition-colors ${
                    viewMode === '2d' ? 'bg-stone-800 text-white shadow-xs' : 'text-stone-600'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" /> 2D 方格图
                </button>
              </div>
            </div>

            {viewMode === '3d' ? (
              <div className="w-full">
                <Suspense
                  fallback={
                    <div className="h-[340px] rounded-2xl bg-emerald-50/60 border border-emerald-200 flex items-center justify-center font-bold text-emerald-900">
                      正在加载 3D 铺砖面积沙盘...
                    </div>
                  }
                >
                  <AreaPerimeter3D
                    mode="area-tiles"
                    width={width}
                    height={height}
                    filledRows={filledRows}
                  />
                </Suspense>
              </div>
            ) : (
            <div
              className="grid gap-1 p-2 rounded-xl border-4 border-orange-500 bg-white"
              style={{ gridTemplateColumns: `repeat(${width}, minmax(0, 1fr))` }}
            >
              {Array.from({ length: width * height }).map((_, idx) => {
                const row = Math.floor(idx / width);
                const filled = row < filledRows;
                return (
                  <div
                    key={idx}
                    className={`w-8 h-8 md:w-10 md:h-10 rounded-md border flex items-center justify-center text-[10px] font-black transition-all ${
                      filled
                        ? 'bg-emerald-400 border-emerald-600 text-white animate-pop'
                        : 'bg-stone-50 border-dashed border-stone-300 text-stone-300'
                    }`}
                  >
                    {filled ? idx + 1 : ''}
                  </div>
                );
              })}
            </div>
            )}

            <button
              type="button"
              onClick={animateFill}
              className="touch-btn px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm inline-flex items-center gap-2 shadow-sm animate-guide-pulse"
            >
              <Grid className="w-4 h-4" />
              铺满 1 平方厘米小方砖！
            </button>

            {filledRows >= height && (
              <div className="flex flex-wrap justify-center gap-3 text-sm font-black animate-pop">
                <span className="px-3.5 py-2 rounded-xl bg-emerald-100 text-emerald-900">
                  🟩 面积（里面小砖块数）= {width} × {height} = {area} 平方厘米
                </span>
                <span className="px-3.5 py-2 rounded-xl bg-orange-100 text-orange-900">
                  🟠 周长（外面橙色一圈）= ({width} + {height}) × 2 = {peri} 厘米
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'compare' && (
        <div className="paper-card rounded-2xl p-5 space-y-4">
          <div className="text-center space-y-1">
            <h4 className="font-black text-stone-800">
              同样用 16 米篱笆（周长都是 16 米），点击切换形状对比面积大小！
            </h4>
            <p className="text-xs text-stone-500">看看同样周长的长方形，面积差了多少倍！</p>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {SAME_PERI_RECTS.map((r, i) => (
              <button
                key={r.label}
                type="button"
                onClick={() => {
                  setCompareIdx(i);
                  setCompareClicked(true);
                }}
                className={`touch-btn px-4 py-2 rounded-xl text-xs font-extrabold border transition ${
                  compareIdx === i
                    ? 'bg-emerald-600 text-white border-emerald-700 shadow-sm'
                    : 'bg-white text-stone-700 border-stone-200 hover:border-emerald-300'
                }`}
              >
                {r.label} → 面积 {r.w * r.h} m²
              </button>
            ))}
          </div>

          <div className="flex flex-col items-center py-4 space-y-3">
            {(() => {
              const cur = SAME_PERI_RECTS[compareIdx];
              return (
                <>
                  <div
                    className="grid gap-1 p-1.5 rounded-xl border-4 border-orange-500 bg-white animate-pop"
                    style={{ gridTemplateColumns: `repeat(${cur.w}, 36px)` }}
                  >
                    {Array.from({ length: cur.w * cur.h }).map((_, k) => (
                      <div
                        key={k}
                        className="w-9 h-9 rounded bg-emerald-400/90 border border-emerald-600 text-white text-xs font-black flex items-center justify-center"
                      >
                        {k + 1}
                      </div>
                    ))}
                  </div>
                  <div className="text-sm font-black text-stone-800">
                    周长 = ({cur.w} + {cur.h}) × 2 = <span className="text-orange-600">16 米</span> ｜ 面积 = {cur.w} × {cur.h} ={' '}
                    <span className="text-emerald-600 text-lg">{cur.w * cur.h} 平方米</span>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}

      {tab === 'units' && (
        <div className="paper-card rounded-2xl p-5 flex flex-col items-center space-y-4">
          <div className="text-center space-y-1">
            <h4 className="font-black text-stone-800">1 平方分米大砖 = 100 块 1 平方厘米小砖！</h4>
            <p className="text-xs text-stone-500">边长 1 分米 = 10 厘米，每行 10 格 × 10 行 = 100 格</p>
          </div>
          <div className="grid grid-cols-10 gap-[2px] p-2 rounded-xl border-4 border-sky-600 bg-sky-100">
            {Array.from({ length: 100 }).map((_, idx) => (
              <div
                key={idx}
                className="w-5 h-5 sm:w-6 sm:h-6 rounded-[3px] bg-emerald-400/85 border border-emerald-600/50 text-[9px] text-white font-bold flex items-center justify-center"
              >
                {idx + 1}
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setUnitsVerified(true)}
            className="touch-btn px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-extrabold text-sm"
          >
            ✓ 我数清了！10 × 10 = 100，面积进率是 100！
          </button>
        </div>
      )}
    </div>
  );
};
