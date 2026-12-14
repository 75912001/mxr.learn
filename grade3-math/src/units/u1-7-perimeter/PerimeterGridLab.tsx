import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Box, Bug, LayoutGrid } from 'lucide-react';
import type { GuidedTask, LabPreset } from '../../types/curriculum';
import { LabModeHeader } from '../../components/labs/LabModeHeader';

const AreaPerimeter3D = lazy(() =>
  import('../../components/three/AreaPerimeter3D').then((m) => ({ default: m.AreaPerimeter3D }))
);

interface PerimeterGridLabProps {
  guidedTasks: GuidedTask[];
  completedTaskIds: string[];
  onCompleteTask: (taskId: string) => void;
  externalPreset?: LabPreset | null;
}

export const PerimeterGridLab: React.FC<PerimeterGridLabProps> = ({
  guidedTasks,
  completedTaskIds,
  onCompleteTask,
  externalPreset,
}) => {
  const [mode, setMode] = useState<'guided' | 'free'>(externalPreset ? 'free' : 'guided');
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');
  const [activeTaskIdx, setActiveTaskIdx] = useState(0);

  const initP =
    externalPreset?.unitId === 'u1-7-perimeter'
      ? externalPreset
      : guidedTasks[0]?.preset?.unitId === 'u1-7-perimeter'
        ? guidedTasks[0].preset
        : { unitId: 'u1-7-perimeter' as const, mode: 'rect' as const, width: 6, height: 4 };

  const [tab, setTab] = useState<'rect' | 'wall' | 'join'>(initP.mode ?? 'rect');
  const [width, setWidth] = useState(initP.width);
  const [height, setHeight] = useState(initP.height);
  const [antStep, setAntStep] = useState<0 | 1 | 2 | 3 | 4>(externalPreset ? 4 : 0);

  const onCompleteRef = useRef(onCompleteTask);
  onCompleteRef.current = onCompleteTask;

  useEffect(() => {
    if (externalPreset && externalPreset.unitId === 'u1-7-perimeter') {
      setMode('free');
      setTab(externalPreset.mode ?? 'rect');
      setWidth(externalPreset.width);
      setHeight(externalPreset.height);
      setAntStep(4);
    }
  }, [externalPreset]);

  useEffect(() => {
    if (mode !== 'guided') return;
    const t = guidedTasks[activeTaskIdx] ?? guidedTasks[0];
    if (t && t.preset.unitId === 'u1-7-perimeter') {
      setTab(t.preset.mode ?? 'rect');
      setWidth(t.preset.width);
      setHeight(t.preset.height);
      setAntStep(0);
    }
  }, [mode, activeTaskIdx, guidedTasks]);

  const activeTask = guidedTasks[activeTaskIdx];
  useEffect(() => {
    if (mode !== 'guided' || !activeTask || completedTaskIds.includes(activeTask.id)) return;
    if (tab === 'rect' && antStep === 4) onCompleteRef.current(activeTask.id);
    if (tab === 'wall' && antStep >= 3) onCompleteRef.current(activeTask.id);
  }, [mode, activeTask, completedTaskIds, tab, antStep]);

  const runAntCrawl = () => {
    setAntStep(1);
    const maxS = tab === 'wall' ? 3 : 4;
    let cur = 1;
    const timer = window.setInterval(() => {
      cur++;
      setAntStep(cur as 0 | 1 | 2 | 3 | 4);
      if (cur >= maxS) window.clearInterval(timer);
    }, 360);
  };

  const cell = 30;
  const rectP = (width + height) * 2;
  const wallP = width + height * 2;
  const joinP = (width * 2 + height) * 2;

  const narration =
    tab === 'rect'
      ? `长 ${width} 米、宽 ${height} 米的长方形，绕外圈爬完 4 条边，周长等于（${width} + ${height}）× 2 = ${rectP} 米！`
      : tab === 'wall'
        ? `长边 ${width} 米靠着院墙不用围篱笆，只需围另外 3 条边：${width} + ${height} + ${height} = ${wallP} 米！`
        : `两个长 ${width}、宽 ${height} 的图形拼一起，中间 2 条宽边藏进去了，新周长 = (${width * 2} + ${height}) × 2 = ${joinP} 米！`;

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
            { id: 'rect', label: '🐜 蚂蚁爬边量周长' },
            { id: 'wall', label: '🧱 靠墙围篱笆（3条边）' },
            { id: 'join', label: '🧩 两个图形拼一拼' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTab(t.id as 'rect' | 'wall' | 'join');
                setAntStep(0);
              }}
              className={`touch-btn px-4 py-2 rounded-xl text-sm font-bold border ${
                tab === t.id ? 'bg-sky-600 text-white border-sky-700' : 'bg-white text-stone-700 border-stone-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      <div className="paper-card rounded-2xl p-5 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="rounded-xl bg-amber-50/70 border border-amber-200 p-3 block space-y-1">
            <div className="flex justify-between text-xs font-extrabold text-amber-900">
              <span>长（横边）：</span>
              <span>{width} 米</span>
            </div>
            <input
              type="range"
              min={2}
              max={tab === 'join' ? 5 : 9}
              value={Math.min(width, tab === 'join' ? 5 : 9)}
              onChange={(e) => {
                setWidth(Number(e.target.value));
                setAntStep(0);
              }}
              className="w-full accent-amber-500"
            />
          </label>
          <label className="rounded-xl bg-sky-50/70 border border-sky-200 p-3 block space-y-1">
            <div className="flex justify-between text-xs font-extrabold text-sky-900">
              <span>宽（竖边）：</span>
              <span>{height} 米</span>
            </div>
            <input
              type="range"
              min={2}
              max={6}
              value={height}
              onChange={(e) => {
                setHeight(Number(e.target.value));
                setAntStep(0);
              }}
              className="w-full accent-sky-600"
            />
          </label>
        </div>

        {/* 3D / 2D Stage */}
        <div className="flex flex-col items-center justify-center rounded-2xl bg-[#FFFDF7] border-2 border-[#EAE2D3] p-4 md:p-5 space-y-4">
          <div className="w-full flex justify-end">
            <div className="inline-flex rounded-xl bg-stone-100 p-0.5 border border-stone-200">
              <button
                type="button"
                onClick={() => setViewMode('3d')}
                className={`px-2.5 py-1 rounded-lg text-xs font-extrabold inline-flex items-center gap-1 transition-colors ${
                  viewMode === '3d' ? 'bg-amber-500 text-white shadow-xs' : 'text-stone-600'
                }`}
              >
                <Box className="w-3.5 h-3.5" /> 3D 围栏沙盘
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
                  <div className="h-[340px] rounded-2xl bg-amber-50/60 border border-amber-200 flex items-center justify-center font-bold text-amber-900">
                    正在加载 3D 围栏周长沙盘...
                  </div>
                }
              >
                <AreaPerimeter3D
                  mode={
                    tab === 'wall'
                      ? 'perimeter-wall'
                      : tab === 'join'
                        ? 'perimeter-join'
                        : 'perimeter-rect'
                  }
                  width={Math.min(width, tab === 'join' ? 5 : 9)}
                  height={height}
                  antStep={antStep}
                />
              </Suspense>
            </div>
          ) : tab === 'join' ? (
            <svg
              viewBox={`0 0 ${width * 2 * cell + 80} ${height * cell + 60}`}
              className="max-w-[440px] w-full h-auto select-none"
            >
              <g transform="translate(40, 26)">
                <rect x={0} y={0} width={width * cell} height={height * cell} fill="#FEF3C7" />
                <rect x={width * cell} y={0} width={width * cell} height={height * cell} fill="#E0F2FE" />
                {/* Hidden interior shared edge */}
                <line
                  x1={width * cell}
                  y1={0}
                  x2={width * cell}
                  y2={height * cell}
                  stroke="#9CA3AF"
                  strokeWidth={2.5}
                  strokeDasharray="6 4"
                />
                {/* Outer perimeter */}
                <rect
                  x={0}
                  y={0}
                  width={width * 2 * cell}
                  height={height * cell}
                  fill="none"
                  stroke="#EA580C"
                  strokeWidth={5}
                />
                <text x={width * cell} y={-8} textAnchor="middle" fontSize="12" fontWeight="800" fill="#B45309">
                  拼成新长 = {width} + {width} = {width * 2} 米
                </text>
                <text
                  x={width * cell}
                  y={height * cell / 2 + 4}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="800"
                  fill="#6B7280"
                >
                  重合边藏里面!
                </text>
              </g>
            </svg>
          ) : (
            <svg
              viewBox={`0 0 ${width * cell + 90} ${height * cell + 70}`}
              className="max-w-[380px] w-full h-auto select-none"
            >
              <g transform="translate(45, 32)">
                {/* Wall at top if wall mode */}
                {tab === 'wall' && (
                  <g>
                    <rect x={-16} y={-16} width={width * cell + 32} height={16} fill="#A8A29E" rx={3} />
                    <text x={(width * cell) / 2} y={-4} textAnchor="middle" fontSize="11" fontWeight="800" fill="#FFFFFF">
                      院墙（靠墙这面不用围篱笆）
                    </text>
                  </g>
                )}

                {/* Interior Grid */}
                <rect x={0} y={0} width={width * cell} height={height * cell} fill="#FEF9C3" />
                {Array.from({ length: width - 1 }).map((_, c) => (
                  <line key={c} x1={(c + 1) * cell} y1={0} x2={(c + 1) * cell} y2={height * cell} stroke="#E5E7EB" />
                ))}
                {Array.from({ length: height - 1 }).map((_, r) => (
                  <line key={r} x1={0} y1={(r + 1) * cell} x2={width * cell} y2={(r + 1) * cell} stroke="#E5E7EB" />
                ))}

                {/* Perimeter edges highlighted step by step */}
                {tab === 'rect' && (
                  <line
                    x1={0}
                    y1={0}
                    x2={width * cell}
                    y2={0}
                    stroke={antStep >= 1 ? '#EA580C' : '#CBD5E1'}
                    strokeWidth={antStep >= 1 ? 6 : 3}
                    strokeLinecap="round"
                  />
                )}
                <line
                  x1={width * cell}
                  y1={0}
                  x2={width * cell}
                  y2={height * cell}
                  stroke={antStep >= (tab === 'wall' ? 1 : 2) ? '#0284C7' : '#CBD5E1'}
                  strokeWidth={antStep >= (tab === 'wall' ? 1 : 2) ? 6 : 3}
                  strokeLinecap="round"
                />
                <line
                  x1={width * cell}
                  y1={height * cell}
                  x2={0}
                  y2={height * cell}
                  stroke={antStep >= (tab === 'wall' ? 2 : 3) ? '#EA580C' : '#CBD5E1'}
                  strokeWidth={antStep >= (tab === 'wall' ? 2 : 3) ? 6 : 3}
                  strokeLinecap="round"
                />
                <line
                  x1={0}
                  y1={height * cell}
                  x2={0}
                  y2={0}
                  stroke={antStep >= (tab === 'wall' ? 3 : 4) ? '#0284C7' : '#CBD5E1'}
                  strokeWidth={antStep >= (tab === 'wall' ? 3 : 4) ? 6 : 3}
                  strokeLinecap="round"
                />

                <text x={(width * cell) / 2} y={height * cell + 22} textAnchor="middle" fontSize="13" fontWeight="800" fill="#EA580C">
                  长 {width} 米
                </text>
                <text x={width * cell + 10} y={(height * cell) / 2 + 4} textAnchor="start" fontSize="13" fontWeight="800" fill="#0284C7">
                  宽 {height} 米
                </text>
              </g>
            </svg>
          )}

          {tab !== 'join' && (
            <button
              type="button"
              onClick={runAntCrawl}
              className="touch-btn px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-sm inline-flex items-center gap-2 shadow-sm animate-guide-pulse"
            >
              <Bug className="w-4 h-4" />
              {tab === 'wall' ? '演示围 3 条边篱笆！' : '让小蚂蚁绕边爬一圈！'}
            </button>
          )}

          {/* Unrolled Straight Ribbon Proof */}
          {(antStep > 0 || tab === 'join') && (
            <div className="w-full max-w-xl rounded-xl bg-emerald-50 border border-emerald-200 p-4 space-y-2 animate-pop">
              <div className="text-xs font-extrabold text-emerald-900">
                把走过的外圈边拉直展开成一条彩带：
              </div>
              {tab === 'rect' && (
                <>
                  <div className="flex gap-1 h-7 rounded-lg overflow-hidden font-black text-xs text-white">
                    {antStep >= 1 && <div style={{ flex: width }} className="bg-orange-500 flex items-center justify-center">长 {width}</div>}
                    {antStep >= 2 && <div style={{ flex: height }} className="bg-sky-500 flex items-center justify-center">宽 {height}</div>}
                    {antStep >= 3 && <div style={{ flex: width }} className="bg-orange-500 flex items-center justify-center">长 {width}</div>}
                    {antStep >= 4 && <div style={{ flex: height }} className="bg-sky-500 flex items-center justify-center">宽 {height}</div>}
                  </div>
                  {antStep === 4 && (
                    <div className="text-center font-black text-emerald-900 text-sm">
                      {width === height
                        ? `正方形周长 = ${width} × 4 = ${rectP} 米！`
                        : `长方形周长 = (${width} + ${height}) × 2 = ${rectP} 米！`}
                    </div>
                  )}
                </>
              )}
              {tab === 'wall' && antStep >= 3 && (
                <div className="text-center font-black text-emerald-900 text-sm">
                  靠墙围篱笆最少 = 长 {width} + 宽 {height} × 2 = {wallP} 米！（省了靠墙的 {width} 米！）
                </div>
              )}
              {tab === 'join' && (
                <div className="text-center font-black text-emerald-900 text-sm">
                  拼后新周长 = ({width * 2} + {height}) × 2 = {joinP} 米（比原来两周长和 {rectP * 2} 米少了 2 条宽 = {height * 2} 米）！
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
