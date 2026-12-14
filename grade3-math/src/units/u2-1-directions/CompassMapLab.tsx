import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Box, Compass, LayoutGrid } from 'lucide-react';
import type { GuidedTask, LabPreset } from '../../types/curriculum';
import { LabModeHeader } from '../../components/labs/LabModeHeader';

const CampusCompass3D = lazy(() =>
  import('./CampusCompass3D').then((m) => ({ default: m.CampusCompass3D }))
);

export interface CampusPlace {
  id: string;
  name: string;
  icon: string;
  row: number; // 0=top(N), 1=mid, 2=bot(S)
  col: number; // 0=left(W), 1=mid, 2=right(E)
}

export const CAMPUS_PLACES: CampusPlace[] = [
  { id: 'gym', name: '体育馆', icon: '🏀', row: 0, col: 0 },
  { id: 'teaching', name: '教学楼', icon: '🏫', row: 0, col: 1 },
  { id: 'tech', name: '科技楼', icon: '🔬', row: 0, col: 2 },
  { id: 'library', name: '图书馆', icon: '📚', row: 1, col: 0 },
  { id: 'playground', name: '操场', icon: '⚽', row: 1, col: 1 },
  { id: 'canteen', name: '食堂', icon: '🍱', row: 1, col: 2 },
  { id: 'art', name: '美术室', icon: '🎨', row: 2, col: 0 },
  { id: 'gate', name: '校大门', icon: '🚪', row: 2, col: 1 },
  { id: 'garden', name: '花园', icon: '🌻', row: 2, col: 2 },
];

export function getDirectionBetween(from: CampusPlace, to: CampusPlace): string {
  const dr = to.row - from.row; // -1 = N, +1 = S
  const dc = to.col - from.col; // -1 = W, +1 = E
  if (dr === 0 && dc === 0) return '同一位置';
  const ns = dr < 0 ? '北' : dr > 0 ? '南' : '';
  const ew = dc > 0 ? '东' : dc < 0 ? '西' : '';
  return `${ew}${ns}`;
}

interface CompassMapLabProps {
  guidedTasks: GuidedTask[];
  completedTaskIds: string[];
  onCompleteTask: (taskId: string) => void;
  externalPreset?: LabPreset | null;
}

export const CompassMapLab: React.FC<CompassMapLabProps> = ({
  guidedTasks,
  completedTaskIds,
  onCompleteTask,
  externalPreset,
}) => {
  const [mode, setMode] = useState<'guided' | 'free'>(externalPreset ? 'free' : 'guided');
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');
  const [activeTaskIdx, setActiveTaskIdx] = useState(0);
  const [centerId, setCenterId] = useState('playground');
  const [targetId, setTargetId] = useState<string | null>(null);
  const [pickMode, setPickMode] = useState<'target' | 'center'>('target');

  const onCompleteRef = useRef(onCompleteTask);
  onCompleteRef.current = onCompleteTask;

  useEffect(() => {
    if (externalPreset && externalPreset.unitId === 'u2-1-directions') {
      setMode('free');
      setCenterId(externalPreset.centerId);
      setTargetId(externalPreset.targetId ?? null);
    }
  }, [externalPreset]);

  useEffect(() => {
    if (mode !== 'guided') return;
    const t = guidedTasks[activeTaskIdx] ?? guidedTasks[0];
    if (t && t.preset.unitId === 'u2-1-directions') {
      setCenterId(t.preset.centerId === 'library' ? 'playground' : t.preset.centerId);
      setTargetId(null);
      setPickMode(t.preset.centerId === 'library' ? 'center' : 'target');
    }
  }, [mode, activeTaskIdx, guidedTasks]);

  const activeTask = guidedTasks[activeTaskIdx];
  useEffect(() => {
    if (mode !== 'guided' || !activeTask || completedTaskIds.includes(activeTask.id)) return;
    const p = activeTask.preset;
    if (p.unitId !== 'u2-1-directions') return;
    if (centerId === p.centerId && (!p.targetId || targetId === p.targetId)) {
      onCompleteRef.current(activeTask.id);
    }
  }, [mode, activeTask, completedTaskIds, centerId, targetId]);

  const centerPlace = CAMPUS_PLACES.find((p) => p.id === centerId) ?? CAMPUS_PLACES[4];
  const targetPlace = CAMPUS_PLACES.find((p) => p.id === targetId);
  const dir = targetPlace ? getDirectionBetween(centerPlace, targetPlace) : null;
  const reverseDir = targetPlace ? getDirectionBetween(targetPlace, centerPlace) : null;

  const narration = targetPlace
    ? `把罗盘放在${centerPlace.name}，${targetPlace.name}在${centerPlace.name}的${dir}方向！反过来，${centerPlace.name}在${targetPlace.name}的${reverseDir}方向！`
    : `当前罗盘放在${centerPlace.name}，点击地图上任意其他建筑查看方向吧！`;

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

      <div className="paper-card rounded-2xl p-5 space-y-4">
        {/* Mode selector for clicking map */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-xl bg-stone-100 p-1">
            <button
              type="button"
              onClick={() => setPickMode('center')}
              className={`touch-btn px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition ${
                pickMode === 'center' ? 'bg-amber-500 text-white shadow-xs' : 'text-stone-600'
              }`}
            >
              🧭 第 1 步：点建筑放置罗盘（观测点）
            </button>
            <button
              type="button"
              onClick={() => setPickMode('target')}
              className={`touch-btn px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition ${
                pickMode === 'target' ? 'bg-sky-600 text-white shadow-xs' : 'text-stone-600'
              }`}
            >
              🎯 第 2 步：点建筑看它在哪个方向
            </button>
          </div>
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-xl bg-stone-100 p-0.5 border border-stone-200">
              <button
                type="button"
                onClick={() => setViewMode('3d')}
                className={`px-2.5 py-1 rounded-lg text-xs font-extrabold inline-flex items-center gap-1 transition-colors ${
                  viewMode === '3d' ? 'bg-sky-600 text-white shadow-xs' : 'text-stone-600'
                }`}
              >
                <Box className="w-3.5 h-3.5" /> 3D 校园沙盘
              </button>
              <button
                type="button"
                onClick={() => setViewMode('2d')}
                className={`px-2.5 py-1 rounded-lg text-xs font-extrabold inline-flex items-center gap-1 transition-colors ${
                  viewMode === '2d' ? 'bg-stone-800 text-white shadow-xs' : 'text-stone-600'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" /> 2D 平面图
              </button>
            </div>
            <div className="text-xs font-black text-stone-500 bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-200 hidden sm:block">
              ⬆️ 上北 · ⬇️ 下南 · ⬅️ 左西 · ➡️ 右东
            </div>
          </div>
        </div>

        {viewMode === '3d' ? (
          <div className="space-y-3">
            <Suspense
              fallback={
                <div className="h-[380px] rounded-2xl bg-sky-50/70 border border-sky-200 flex items-center justify-center font-bold text-sky-900">
                  正在加载 3D 迷你校园沙盘...
                </div>
              }
            >
              <CampusCompass3D
                centerId={centerId}
                targetId={targetId}
                pickMode={pickMode}
                onSelectBuilding={(pid) => {
                  if (pickMode === 'center') {
                    setCenterId(pid);
                    if (targetId === pid) setTargetId(null);
                    setPickMode('target');
                  } else if (pid !== centerId) {
                    setTargetId(pid);
                  }
                }}
              />
            </Suspense>
            {/* Quick accessible building chips below 3D scene for easy tapping */}
            <div className="flex flex-wrap justify-center gap-1.5">
              {CAMPUS_PLACES.map((place) => {
                const isCenter = place.id === centerId;
                const isTarget = place.id === targetId;
                return (
                  <button
                    key={place.id}
                    type="button"
                    onClick={() => {
                      if (pickMode === 'center') {
                        setCenterId(place.id);
                        if (targetId === place.id) setTargetId(null);
                        setPickMode('target');
                      } else if (!isCenter) {
                        setTargetId(place.id);
                      }
                    }}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold border transition ${
                      isCenter
                        ? 'bg-amber-500 text-white border-amber-600'
                        : isTarget
                          ? 'bg-sky-600 text-white border-sky-700'
                          : 'bg-white text-stone-700 border-stone-200 hover:border-amber-400'
                    }`}
                  >
                    {place.icon} {place.name}
                    {isCenter ? ' (罗盘)' : ''}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
        /* 3x3 Interactive 2D Campus Grid */
        <div className="grid grid-cols-3 gap-3 max-w-xl mx-auto py-2">
          {CAMPUS_PLACES.map((place) => {
            const isCenter = place.id === centerId;
            const isTarget = place.id === targetId;
            const relDir = !isCenter ? getDirectionBetween(centerPlace, place) : null;
            return (
              <button
                key={place.id}
                type="button"
                onClick={() => {
                  if (pickMode === 'center') {
                    setCenterId(place.id);
                    if (targetId === place.id) setTargetId(null);
                    setPickMode('target');
                  } else if (!isCenter) {
                    setTargetId(place.id);
                  }
                }}
                className={`touch-btn p-3.5 rounded-2xl border-2 text-center transition flex flex-col items-center justify-center space-y-1 relative ${
                  isCenter
                    ? 'bg-amber-100 border-amber-500 shadow-md ring-2 ring-amber-200'
                    : isTarget
                      ? 'bg-sky-100 border-sky-500 shadow-md ring-2 ring-sky-200'
                      : 'bg-white border-stone-200 hover:border-amber-300'
                }`}
              >
                <span className="text-2xl">{place.icon}</span>
                <span className="font-black text-sm text-stone-800">{place.name}</span>
                {isCenter ? (
                  <span className="px-2 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-black inline-flex items-center gap-0.5">
                    <Compass className="w-3 h-3" /> 观测中心
                  </span>
                ) : (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold ${
                      isTarget ? 'bg-sky-600 text-white' : 'bg-stone-100 text-stone-600'
                    }`}
                  >
                    在{relDir}面
                  </span>
                )}
              </button>
            );
          })}
        </div>
        )}

        {/* Live Relative Direction Summary */}
        <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-200 p-4 text-center space-y-1.5">
          {targetPlace ? (
            <>
              <div className="text-base font-black text-emerald-900">
                🎯 <span className="text-sky-700">{targetPlace.name}</span> 在{' '}
                <span className="text-amber-700">{centerPlace.name}</span> 的{' '}
                <span className="px-2 py-0.5 rounded-lg bg-emerald-600 text-white">{dir}</span> 方向！
              </div>
              <div className="text-xs font-bold text-stone-600">
                🔄 方向相对性：反过来，<span className="text-amber-700">{centerPlace.name}</span> 在{' '}
                <span className="text-sky-700">{targetPlace.name}</span> 的{' '}
                <strong className="text-rose-600">{reverseDir}</strong> 方向！
              </div>
            </>
          ) : (
            <div className="text-sm font-bold text-emerald-900">
              🧭 当前罗盘已放在【{centerPlace.name}】上，请点击任意其他建筑查看它的方向！
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
