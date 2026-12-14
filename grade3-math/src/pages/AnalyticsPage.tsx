import React, { useRef, useState } from 'react';
import {
  BarChart3,
  Download,
  HeartHandshake,
  RotateCcw,
  Sparkles,
  Upload,
} from 'lucide-react';
import { useLearning } from '../context/LearningContext';
import { GRADE3_UNITS } from '../units/catalog';
import { getMisconception } from '../engine/misconceptionAnalyzer';
import { exportStoreAsFile } from '../services/storage';
import type { LearningStore } from '../types/learning';

export const AnalyticsPage: React.FC = () => {
  const { store, learner, importStoreData, resetLearnerData } = useLearning();
  const [importMsg, setImportMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const readyUnits = GRADE3_UNITS.filter((u) => u.status === 'ready');
  const allKps = readyUnits.flatMap((u) => u.knowledgePoints.map((kp) => ({ unit: u, kp })));

  const allMistakes = Object.values(learner.mistakes);
  const activeMistakes = allMistakes.filter((m) => !m.mastered);
  const masteredMistakes = allMistakes.filter((m) => m.mastered);

  // Aggregate misconception frequency across all mistakes (weighted by wrongCount)
  const misStatsMap = new Map<string, { id: string; count: number; activeCount: number }>();
  for (const m of allMistakes) {
    const prev = misStatsMap.get(m.misconceptionId) ?? {
      id: m.misconceptionId,
      count: 0,
      activeCount: 0,
    };
    prev.count += m.wrongCount;
    if (!m.mastered) prev.activeCount += 1;
    misStatsMap.set(m.misconceptionId, prev);
  }
  const topMisconceptions = Array.from(misStatsMap.values()).sort((a, b) => b.count - a.count);

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as LearningStore;
        if (parsed?.version === 1 && parsed.learners) {
          importStoreData(parsed);
          setImportMsg('✓ 学习档案导入恢复成功！');
        } else {
          setImportMsg('✗ 文件格式不正确，请选择本系统导出的 JSON 档案。');
        }
      } catch {
        setImportMsg('✗ 解析 JSON 文件失败。');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      {/* Overview Header */}
      <div className="paper-card rounded-3xl p-6 bg-gradient-to-r from-sky-50/80 via-white to-amber-50/60 border-sky-200/80">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-stone-800 flex items-center gap-2">
              <BarChart3 className="w-6 h-6 text-sky-600" />
              学情分析与家长辅导中心
            </h1>
            <p className="text-sm text-stone-600 mt-1">
              基于本地真实做题与错因数据，实时生成薄弱点诊断与 3 分钟家庭辅导建议。
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => exportStoreAsFile(store)}
              className="touch-btn px-3.5 py-2 rounded-xl bg-white border border-stone-200 hover:border-sky-400 text-xs font-bold text-stone-700 inline-flex items-center gap-1.5"
            >
              <Download className="w-4 h-4 text-sky-600" /> 导出档案备份
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="touch-btn px-3.5 py-2 rounded-xl bg-white border border-stone-200 hover:border-amber-400 text-xs font-bold text-stone-700 inline-flex items-center gap-1.5"
            >
              <Upload className="w-4 h-4 text-amber-600" /> 导入恢复
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={handleImportFile}
            />
          </div>
        </div>
        {importMsg && (
          <div className="mt-3 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-2 rounded-xl border border-emerald-200">
            {importMsg}
          </div>
        )}
      </div>

      {/* Knowledge Point Mastery Grid */}
      <section className="paper-card rounded-3xl p-6 space-y-4">
        <h2 className="text-lg font-black text-stone-800 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-500" />
          各知识点掌握进度（100 题库覆盖度）
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {allKps.map(({ unit, kp }) => {
            const prog = learner.progressByKp[kp.id];
            const solved = prog?.correctQuestionIds.length ?? 0;
            const answered = prog?.answeredQuestionIds.length ?? 0;
            const bestAcc = prog?.bestAccuracy ?? 0;
            const guidedDone = prog?.completedGuidedTaskIds.length ?? 0;
            const guidedTotal = kp.guidedTasks.length;

            return (
              <div
                key={kp.id}
                className="rounded-2xl border border-stone-200 bg-[#FFFDF7] p-4 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-bold text-stone-400">{unit.title}</div>
                    <div className="font-black text-stone-800 text-sm">{kp.title}</div>
                  </div>
                  <div className="text-sm font-bold text-amber-500 shrink-0">
                    {'⭐'.repeat(prog?.stars ?? 0) || '☆☆☆'}
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 text-xs font-bold text-stone-600">
                  <span>教具任务：{guidedDone}/{guidedTotal}</span>
                  <span>已做：{answered}/{kp.questionCount} 题</span>
                  <span>最高正确率：{bestAcc}%</span>
                </div>

                <div className="w-full h-2.5 rounded-full bg-stone-200/80 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-amber-400 to-emerald-500 rounded-full transition-all"
                    style={{ width: `${Math.min(100, (solved / kp.questionCount) * 100)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Parent Guidance Section based on Misconception Profile */}
      <section className="paper-card rounded-3xl p-6 space-y-4 border-amber-200/80">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-black text-stone-800 flex items-center gap-2">
            <HeartHandshake className="w-5 h-5 text-rose-500" />
            高频错因画像 &amp; 家长专属辅导方案
          </h2>
          <span className="text-xs font-bold text-stone-500">
            待消灭 {activeMistakes.length} 题 · 已消灭 {masteredMistakes.length} 题
          </span>
        </div>

        {topMisconceptions.length === 0 ? (
          <div className="rounded-2xl bg-amber-50/60 border border-amber-200 p-5 text-sm text-stone-700">
            目前尚未记录到高频错因。孩子完成几次练习后，系统会自动归纳最容易丢分的算理薄弱项，并在这里给出具体辅导话术和家庭 3 分钟小游戏！
          </div>
        ) : (
          <div className="space-y-3.5">
            {topMisconceptions.slice(0, 5).map((item, idx) => {
              const def = getMisconception(item.id);
              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-rose-200/80 bg-white p-4 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-rose-500 text-white text-xs font-black flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <span className="font-black text-stone-800">{def.name}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs font-bold">
                      <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800">
                        累计触发 {item.count} 次
                      </span>
                      {item.activeCount > 0 ? (
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                          {item.activeCount} 题待消灭
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                          ✓ 均已消灭
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs md:text-sm">
                    <div className="rounded-xl bg-sky-50/70 border border-sky-100 p-3 space-y-1">
                      <div className="font-extrabold text-sky-900">👨‍👩‍👧 家长辅导建议</div>
                      <p className="text-stone-700 leading-relaxed">{def.parentGuidance}</p>
                    </div>
                    <div className="rounded-xl bg-emerald-50/70 border border-emerald-100 p-3 space-y-1">
                      <div className="font-extrabold text-emerald-900">🎲 3 分钟家庭生活小练习</div>
                      <p className="text-stone-700 leading-relaxed">{def.homeActivity}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Recent Sessions */}
      <section className="paper-card rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-black text-stone-800">最近练习记录</h2>
          {learner.sessions.length > 0 && (
            <span className="text-xs font-bold text-stone-400">
              共完成 {learner.sessions.length} 次巩固练习
            </span>
          )}
        </div>

        {learner.sessions.length === 0 ? (
          <p className="text-sm text-stone-500">还没有练习记录，快去完成第一次闯关吧！</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-stone-200 text-xs text-stone-500">
                  <th className="py-2 pr-3">时间</th>
                  <th className="py-2 pr-3">模式</th>
                  <th className="py-2 pr-3">成绩</th>
                  <th className="py-2 pr-3">正确率</th>
                  <th className="py-2">用时</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {learner.sessions.slice(0, 10).map((s) => (
                  <tr key={s.id} className="text-stone-700">
                    <td className="py-2.5 pr-3 text-xs font-mono">
                      {new Date(s.completedAt).toLocaleString('zh-CN', {
                        month: '2-digit',
                        day: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="py-2.5 pr-3 text-xs font-bold">
                      {s.mode === 'mistake-review' ? '🔥 错题消灭' : '📚 题库闯关'}
                    </td>
                    <td className="py-2.5 pr-3 font-bold">
                      {s.correct} / {s.total}
                    </td>
                    <td className="py-2.5 pr-3 font-black text-amber-600">{s.accuracy}%</td>
                    <td className="py-2.5 text-xs text-stone-500">{s.durationSec} 秒</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Danger Zone: Reset */}
        <div className="pt-4 border-t border-stone-200 flex justify-end">
          <button
            type="button"
            onClick={() => {
              if (window.confirm('确定要清空所有本地学习记录和错题本重新开始吗？（建议先点击上方导出备份）')) {
                resetLearnerData();
              }
            }}
            className="px-3 py-1.5 rounded-xl text-xs font-bold text-stone-400 hover:text-rose-600 hover:bg-rose-50 inline-flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" /> 重置本地档案
          </button>
        </div>
      </section>
    </div>
  );
};
