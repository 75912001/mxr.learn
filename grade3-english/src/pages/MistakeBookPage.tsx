import React, { useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  FlaskConical,
  Play,
  Volume2,
} from 'lucide-react';
import type { LabPreset, SkillDomain } from '../types/curriculum';
import { useLearning } from '../context/LearningContext';
import { getMisconceptionById } from '../engine/misconceptionAnalyzer';
import { getQuestionById } from '../engine/questionEngine';
import { getUnitById } from '../units/catalog';
import { speakEnglish } from '../services/speech';
import { PracticeArena } from '../components/practice/PracticeArena';

interface MistakeBookPageProps {
  onOpenLabWithPreset: (preset: LabPreset) => void;
  onGoHome: () => void;
}

const DOMAIN_LABELS: Record<SkillDomain | 'all', string> = {
  all: '全部错题',
  phonics: '自然拼读',
  vocab: '词汇拼写',
  dialogue: '情景对话',
  grammar: '句型语法',
};

export const MistakeBookPage: React.FC<MistakeBookPageProps> = ({
  onOpenLabWithPreset,
  onGoHome,
}) => {
  const { learner, recordPracticeSession } = useLearning();
  const [domainFilter, setDomainFilter] = useState<SkillDomain | 'all'>('all');
  const [showMastered, setShowMastered] = useState(false);
  const [reviewingIds, setReviewingIds] = useState<string[] | null>(null);

  const allMistakes = Object.values(learner.mistakes).sort(
    (a, b) => Date.parse(b.lastWrongAt) - Date.parse(a.lastWrongAt)
  );
  const activeMistakes = allMistakes.filter((m) => !m.mastered);
  const masteredMistakes = allMistakes.filter((m) => m.mastered);

  const visibleList = (showMastered ? masteredMistakes : activeMistakes).filter(
    (m) => domainFilter === 'all' || m.domain === domainFilter
  );

  const startReview = (ids: string[]) => {
    const valid = ids.filter((id) => Boolean(getQuestionById(id)));
    if (valid.length > 0) setReviewingIds(valid);
  };

  if (reviewingIds) {
    const qs = reviewingIds
      .map((id) => getQuestionById(id))
      .filter((q): q is NonNullable<typeof q> => Boolean(q));

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-black text-xl text-stone-800">🔥 错题消灭重练模式</h2>
          <button
            type="button"
            onClick={() => setReviewingIds(null)}
            className="px-4 py-2 rounded-xl bg-stone-100 text-stone-700 text-xs font-bold"
          >
            退出重练
          </button>
        </div>
        <PracticeArena
          questions={qs}
          mode="mistake-review"
          onOpenLabWithPreset={(preset) => {
            setReviewingIds(null);
            onOpenLabWithPreset(preset);
          }}
          onComplete={(summary) => {
            if (qs[0]) {
              recordPracticeSession({
                unitId: qs[0].unitId,
                kpId: qs[0].kpId,
                domain: qs[0].domain,
                mode: 'mistake-review',
                ...summary,
              });
            }
            setReviewingIds(null);
          }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="paper-card rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-stone-800 flex items-center gap-2">
            <ClipboardCheck className="w-6 h-6 text-rose-500" />
            智能错题本（连对 2 次自动消灭）
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            待复习 <strong>{activeMistakes.length}</strong> 道 · 已彻底消灭{' '}
            <strong>{masteredMistakes.length}</strong> 道
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {activeMistakes.length > 0 && !showMastered && (
            <button
              type="button"
              onClick={() => startReview(visibleList.slice(0, 8).map((m) => m.questionId))}
              disabled={visibleList.length === 0}
              className="touch-btn px-5 py-2.5 rounded-2xl bg-rose-500 text-white font-black text-sm inline-flex items-center gap-1.5 hover:bg-rose-600 disabled:opacity-40"
            >
              <Play className="w-4 h-4" />
              立即消灭当前错题（最多 8 题）
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowMastered((s) => !s)}
            className="touch-btn px-4 py-2.5 rounded-2xl bg-white border border-stone-200 text-stone-700 font-bold text-xs"
          >
            {showMastered ? `看未消灭 (${activeMistakes.length})` : `看已消灭 (${masteredMistakes.length})`}
          </button>
        </div>
      </div>

      {/* Domain filter pills */}
      <div className="flex flex-wrap gap-2">
        {(['all', 'phonics', 'vocab', 'dialogue', 'grammar'] as const).map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => setDomainFilter(d)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-black border transition ${
              domainFilter === d
                ? 'bg-stone-900 text-white border-stone-900'
                : 'bg-white text-stone-600 border-stone-200 hover:bg-stone-50'
            }`}
          >
            {DOMAIN_LABELS[d]}
          </button>
        ))}
      </div>

      {visibleList.length === 0 ? (
        <div className="paper-card rounded-3xl p-10 text-center space-y-3">
          <div className="text-4xl">✨</div>
          <div className="font-black text-lg text-stone-700">
            {showMastered ? '还没有已消灭的错题记录' : '太棒了！目前没有待复习错题'}
          </div>
          <button
            type="button"
            onClick={onGoHome}
            className="touch-btn px-5 py-2.5 rounded-2xl bg-sky-600 text-white font-black text-sm"
          >
            回课程地图继续探险
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {visibleList.map((m) => {
            const misc = getMisconceptionById(m.misconceptionId);
            const unit = getUnitById(m.unitId);
            return (
              <div key={m.questionId} className="paper-card rounded-3xl p-5 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                      <span className="px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-800">
                        {unit?.unitNumberLabel ?? m.unitId}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-700">
                        🩺 {misc.shortLabel}
                      </span>
                      {m.mastered ? (
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> 已消灭
                        </span>
                      ) : (
                        <span className="text-stone-500">
                          复习进度：{m.consecutiveCorrect}/2 · 累计错 {m.wrongCount} 次
                        </span>
                      )}
                    </div>
                    <div className="font-black text-base text-stone-800 whitespace-pre-line">
                      {m.prompt}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {m.audioText && (
                      <button
                        type="button"
                        onClick={() =>
                          speakEnglish(m.audioText!, {
                            accent: learner.settings.accent,
                            slow: true,
                          })
                        }
                        className="px-3 py-1.5 rounded-xl bg-sky-50 border border-sky-200 text-sky-800 text-xs font-bold inline-flex items-center gap-1"
                      >
                        <Volume2 className="w-3.5 h-3.5" /> 听发音
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onOpenLabWithPreset(m.labPreset)}
                      className="px-3 py-1.5 rounded-xl bg-amber-100 text-amber-900 text-xs font-black inline-flex items-center gap-1"
                    >
                      <FlaskConical className="w-3.5 h-3.5" /> 回实验室
                    </button>
                    {!m.mastered && (
                      <button
                        type="button"
                        onClick={() => startReview([m.questionId])}
                        className="px-3 py-1.5 rounded-xl bg-rose-500 text-white text-xs font-black"
                      >
                        重练这题
                      </button>
                    )}
                  </div>
                </div>

                <div className="rounded-2xl bg-stone-50 border border-stone-200 p-3 text-xs space-y-1">
                  <div>
                    <span className="font-bold text-emerald-700">正确答案：</span>
                    <span className="english-display font-black text-stone-800">{m.correctAnswer}</span>
                    <span className="ml-3 text-rose-600">
                      曾错答：{m.wrongAnswers.join(' / ')}
                    </span>
                  </div>
                  <div className="text-stone-600">💡 {misc.kidTip}</div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
