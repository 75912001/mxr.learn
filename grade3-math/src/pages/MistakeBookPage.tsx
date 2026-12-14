import React, { useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  Filter,
  Play,
  Sparkles,
  Wand2,
} from 'lucide-react';
import type { LabPreset, Question } from '../types/curriculum';
import { useLearning } from '../context/LearningContext';
import { getKnowledgePointById, GRADE3_UNITS } from '../units/catalog';
import { getMisconception } from '../engine/misconceptionAnalyzer';
import { drawMistakeReviewQuestions, getQuestionById } from '../engine/questionEngine';
import { PracticeArena } from '../components/practice/PracticeArena';

interface MistakeBookPageProps {
  onOpenLabWithPreset: (preset: LabPreset) => void;
  onGoHome: () => void;
}

export const MistakeBookPage: React.FC<MistakeBookPageProps> = ({
  onOpenLabWithPreset,
  onGoHome,
}) => {
  const { learner } = useLearning();
  const [statusFilter, setStatusFilter] = useState<'active' | 'mastered' | 'all'>('active');
  const [unitFilter, setUnitFilter] = useState<string>('all');
  const [misFilter, setMisFilter] = useState<string>('all');
  const [drillQuestions, setDrillQuestions] = useState<Question[] | null>(null);

  const allMistakes = Object.values(learner.mistakes).sort(
    (a, b) => Date.parse(b.lastWrongAt) - Date.parse(a.lastWrongAt)
  );
  const activeCount = allMistakes.filter((m) => !m.mastered).length;
  const halfwayCount = allMistakes.filter((m) => !m.mastered && m.consecutiveCorrect === 1).length;
  const masteredCount = allMistakes.filter((m) => m.mastered).length;

  const presentMisIds = Array.from(new Set(allMistakes.map((m) => m.misconceptionId)));

  const filtered = allMistakes.filter((m) => {
    if (statusFilter === 'active' && m.mastered) return false;
    if (statusFilter === 'mastered' && !m.mastered) return false;
    if (unitFilter !== 'all' && m.unitId !== unitFilter) return false;
    if (misFilter !== 'all' && m.misconceptionId !== misFilter) return false;
    return true;
  });

  if (drillQuestions && drillQuestions.length > 0) {
    const first = drillQuestions[0];
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-black text-rose-900">🔥 错题消灭专项挑战</h2>
          <button
            type="button"
            onClick={() => setDrillQuestions(null)}
            className="touch-btn px-4 py-2 rounded-xl bg-white border border-stone-200 text-sm font-bold text-stone-700"
          >
            退出挑战返回错题本
          </button>
        </div>
        <PracticeArena
          unitId={first.unitId}
          kpId={first.kpId}
          kpTitle="错题消灭专项巩固"
          customQuestions={drillQuestions}
          mode="mistake-review"
          onOpenLabWithPreset={onOpenLabWithPreset}
          onExitCustom={() => setDrillQuestions(null)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="paper-card rounded-3xl p-6 bg-gradient-to-r from-rose-50/80 via-white to-amber-50/50 border-rose-200/80">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-black text-stone-800 flex items-center gap-2">
              <ClipboardCheck className="w-6 h-6 text-rose-500" />
              智能错题本与错因诊断
            </h1>
            <p className="text-sm text-stone-600">
              每道错题都会自动分析错因、支持一键回到教具动态演示；<strong>连续答对 2 次</strong>即可成功消灭！
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="px-4 py-2 rounded-2xl bg-white border border-rose-200 text-center">
              <div className="text-[11px] font-bold text-stone-500">待消灭</div>
              <div className="text-xl font-black text-rose-600">{activeCount}</div>
            </div>
            <div className="px-4 py-2 rounded-2xl bg-white border border-amber-200 text-center">
              <div className="text-[11px] font-bold text-stone-500">巩固中 (1/2)</div>
              <div className="text-xl font-black text-amber-600">{halfwayCount}</div>
            </div>
            <div className="px-4 py-2 rounded-2xl bg-white border border-emerald-200 text-center">
              <div className="text-[11px] font-bold text-stone-500">已消灭</div>
              <div className="text-xl font-black text-emerald-600">{masteredCount}</div>
            </div>
          </div>
        </div>

        {activeCount > 0 && (
          <div className="mt-4 pt-4 border-t border-rose-200/60 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-bold text-rose-800">
              系统将按当前筛选条件抽取未消灭错题，优先复习出错次数最多的题目。
            </span>
            <button
              type="button"
              onClick={() => {
                const qs = drawMistakeReviewQuestions(learner, {
                  unitId: unitFilter === 'all' ? undefined : unitFilter,
                  misconceptionId: misFilter === 'all' ? undefined : misFilter,
                  maxCount: 10,
                });
                if (qs.length > 0) setDrillQuestions(qs);
              }}
              className="touch-btn px-5 py-2.5 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-black text-sm inline-flex items-center gap-1.5 shadow-sm"
            >
              <Play className="w-4 h-4 fill-current" />
              一键开启错题消灭挑战
            </button>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="inline-flex items-center gap-1 text-xs font-bold text-stone-500">
          <Filter className="w-4 h-4" /> 筛选：
        </div>
        <div className="inline-flex rounded-xl bg-white border border-stone-200 p-1">
          {[
            { id: 'active', label: `待消灭 (${activeCount})` },
            { id: 'mastered', label: `已消灭 (${masteredCount})` },
            { id: 'all', label: `全部 (${allMistakes.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id as 'active' | 'mastered' | 'all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                statusFilter === tab.id ? 'bg-stone-900 text-white' : 'text-stone-600'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <select
          value={unitFilter}
          onChange={(e) => setUnitFilter(e.target.value)}
          className="px-3 py-2 rounded-xl bg-white border border-stone-200 text-xs font-bold text-stone-700"
        >
          <option value="all">全部单元</option>
          {GRADE3_UNITS.filter((u) => u.status === 'ready').map((u) => (
            <option key={u.id} value={u.id}>
              {u.title}
            </option>
          ))}
        </select>

        {presentMisIds.length > 0 && (
          <select
            value={misFilter}
            onChange={(e) => setMisFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-white border border-stone-200 text-xs font-bold text-stone-700"
          >
            <option value="all">全部错因标签</option>
            {presentMisIds.map((id) => (
              <option key={id} value={id}>
                {getMisconception(id).shortLabel}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="paper-card rounded-3xl p-10 text-center space-y-3">
          <div className="text-4xl">{allMistakes.length === 0 ? '🌟' : '🎉'}</div>
          <h3 className="text-lg font-black text-stone-800">
            {allMistakes.length === 0
              ? '错题本目前空空如也！'
              : '当前筛选条件下没有待消灭的错题！'}
          </h3>
          <p className="text-sm text-stone-500">
            {allMistakes.length === 0
              ? '快去课程地图挑一个单元做练习吧，遇到错题系统会自动帮你记录和诊断！'
              : '太棒了，继续保持！'}
          </p>
          <button
            type="button"
            onClick={onGoHome}
            className="touch-btn px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm"
          >
            去课程地图学习
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((m) => {
            const mis = getMisconception(m.misconceptionId);
            const info = getKnowledgePointById(m.kpId);
            return (
              <div
                key={m.questionId}
                className={`paper-card rounded-2xl p-5 space-y-3 border-2 ${
                  m.mastered ? 'border-emerald-200 bg-emerald-50/20' : 'border-rose-200/70'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                    <span className="px-2.5 py-1 rounded-lg bg-stone-100 text-stone-700">
                      {info?.unit.shortTitle} · {info?.kp.title}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-rose-100 text-rose-800">
                      错因：{mis.shortLabel}
                    </span>
                    <span className="text-stone-400">累计出错 {m.wrongCount} 次</span>
                  </div>

                  {m.mastered ? (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold">
                      <Sparkles className="w-3.5 h-3.5" /> 已消灭 (2/2)
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-extrabold">
                      <CheckCircle2 className="w-3.5 h-3.5" /> 消灭进度 {m.consecutiveCorrect} / 2
                    </span>
                  )}
                </div>

                <div className="text-base font-black text-stone-800">{m.prompt}</div>

                <div className="flex flex-wrap gap-4 text-xs font-bold">
                  <span className="text-rose-700">
                    曾填错答：{m.wrongAnswers.join('、')}
                  </span>
                  <span className="text-emerald-700">正确答案：{m.correctAnswer}</span>
                </div>

                <div className="rounded-xl bg-amber-50/70 border border-amber-200/80 p-3.5 text-xs md:text-sm text-stone-700 space-y-1">
                  <div className="font-bold text-amber-900">💡 针对性指导（{mis.name}）：</div>
                  <p>{mis.kidTip}</p>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
                  {m.labPreset && (
                    <button
                      type="button"
                      onClick={() => onOpenLabWithPreset(m.labPreset!)}
                      className="touch-btn px-4 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-900 border border-sky-200 text-xs font-extrabold inline-flex items-center gap-1.5"
                    >
                      <Wand2 className="w-3.5 h-3.5" />
                      去教具动态演示这题
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      const q = getQuestionById(m.kpId, m.questionId);
                      if (q) setDrillQuestions([q]);
                    }}
                    className="touch-btn px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-extrabold"
                  >
                    单题立刻重做
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
