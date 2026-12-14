import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Delete,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  Wand2,
  XCircle,
} from 'lucide-react';
import type { LabPreset, Question } from '../../types/curriculum';
import { useLearning, type RecordAnswerResult } from '../../context/LearningContext';
import { drawPracticeQuestions, getQuestionPool } from '../../engine/questionEngine';
import { getMisconception } from '../../engine/misconceptionAnalyzer';
import { playFeedbackTone, speakChinese } from '../../services/speech';
import { QuestionVisualCard } from './QuestionVisualCard';
import { FractionSvg } from '../math/FractionSvg';
import { CelebrationBurst } from '../motion/CelebrationBurst';

interface PracticeArenaProps {
  unitId: string;
  kpId: string;
  kpTitle: string;
  /** If provided, runs a dedicated drill on these exact questions (e.g. mistake review) */
  customQuestions?: Question[];
  mode?: 'standard' | 'mistake-review';
  onOpenLabWithPreset: (preset: LabPreset) => void;
  onExitCustom?: () => void;
}

interface SessionResultItem {
  question: Question;
  userAnswer: string;
  isCorrect: boolean;
  misconceptionId?: string;
}

export const PracticeArena: React.FC<PracticeArenaProps> = ({
  unitId,
  kpId,
  kpTitle,
  customQuestions,
  mode = 'standard',
  onOpenLabWithPreset,
  onExitCustom,
}) => {
  const { learner, recordQuestionAnswer, recordPracticeSession } = useLearning();
  const [batchSize, setBatchSize] = useState<number>(10);
  const [questions, setQuestions] = useState<Question[]>(() => customQuestions ?? []);
  const [phase, setPhase] = useState<'setup' | 'playing' | 'summary'>(
    customQuestions && customQuestions.length > 0 ? 'playing' : 'setup'
  );
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answerInput, setAnswerInput] = useState('');
  // Interactive states
  const [shadedSlices, setShadedSlices] = useState<number[]>([]);
  const [verticalDigits, setVerticalDigits] = useState<string[]>(['', '', '', '']);
  const [activeDigitPos, setActiveDigitPos] = useState<number>(3); // Start at ones place (rightmost index 3)

  const [feedback, setFeedback] = useState<RecordAnswerResult | null>(null);
  const [burst, setBurst] = useState<{ key: number; label?: string } | null>(null);
  const [results, setResults] = useState<SessionResultItem[]>([]);
  const startedAtRef = useRef<number>(Date.now());

  const pool = getQuestionPool(kpId);
  const progress = learner.progressByKp[kpId];
  const activeMistakesForKp = Object.values(learner.mistakes).filter(
    (m) => m.kpId === kpId && !m.mastered
  );

  useEffect(() => {
    if (customQuestions && customQuestions.length > 0) {
      setQuestions(customQuestions);
      setPhase('playing');
      setCurrentIdx(0);
      setResults([]);
      setFeedback(null);
      resetPerQuestionState(customQuestions[0]);
      startedAtRef.current = Date.now();
    }
  }, [customQuestions]);

  const currentQ = questions[currentIdx];

  const resetPerQuestionState = (q?: Question) => {
    setAnswerInput('');
    setShadedSlices([]);
    setVerticalDigits(['', '', '', '']);
    setActiveDigitPos(3);
    setFeedback(null);
    if (q && learner.settings.autoReadQuestion) {
      speakChinese(q.prompt);
    }
  };

  const startStandardSession = (size: number) => {
    const drawn = drawPracticeQuestions(kpId, size, learner);
    setQuestions(drawn);
    setCurrentIdx(0);
    setResults([]);
    setPhase('playing');
    startedAtRef.current = Date.now();
    resetPerQuestionState(drawn[0]);
  };

  const getComposedAnswer = (): string => {
    if (!currentQ) return '';
    if (currentQ.kind === 'interactive' && currentQ.interactive) {
      if (currentQ.interactive.kind === 'shade-fraction') {
        return `${shadedSlices.length}/${currentQ.interactive.denominator}`;
      }
      if (currentQ.interactive.kind === 'vertical-fill') {
        const joined = verticalDigits.join('').replace(/^0+(?=\d)/, '');
        return joined;
      }
    }
    return answerInput.trim();
  };

  const handleSubmit = (overrideAnswer?: string) => {
    if (!currentQ || feedback) return;
    const finalAns = (overrideAnswer ?? getComposedAnswer()).trim();
    if (!finalAns) return;

    const outcome = recordQuestionAnswer(currentQ, finalAns);
    setFeedback(outcome);
    setResults((prev) => [
      ...prev,
      {
        question: currentQ,
        userAnswer: finalAns,
        isCorrect: outcome.isCorrect,
        misconceptionId: outcome.misconceptionId,
      },
    ]);

    if (outcome.isCorrect) {
      setBurst({
        key: Date.now(),
        label: outcome.mistakeMasteredNow ? '错题消灭成功！' : '答对啦！真棒！',
      });
    }
    if (learner.settings.soundEnabled) {
      playFeedbackTone(outcome.isCorrect ? 'success' : 'try-again');
    }
  };

  const handleNext = () => {
    if (currentIdx + 1 < questions.length) {
      const nextIdx = currentIdx + 1;
      setCurrentIdx(nextIdx);
      resetPerQuestionState(questions[nextIdx]);
    } else {
      // Finalize session
      const correctCount = results.filter((r) => r.isCorrect).length;
      const accuracy = Math.round((correctCount / Math.max(1, questions.length)) * 100);
      const misCounts: Record<string, number> = {};
      for (const r of results) {
        if (!r.isCorrect && r.misconceptionId) {
          misCounts[r.misconceptionId] = (misCounts[r.misconceptionId] ?? 0) + 1;
        }
      }
      recordPracticeSession({
        unitId,
        kpId,
        mode,
        total: questions.length,
        correct: correctCount,
        accuracy,
        durationSec: Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000)),
        misconceptionCounts: misCounts,
      });
      if (learner.settings.soundEnabled && accuracy >= 80) {
        playFeedbackTone('celebrate');
      }
      setPhase('summary');
    }
  };

  const handleKeypadPress = (key: string) => {
    if (feedback) return;
    if (currentQ?.interactive?.kind === 'vertical-fill') {
      if (key === 'BACK') {
        setVerticalDigits((prev) => {
          const next = [...prev];
          if (next[activeDigitPos]) {
            next[activeDigitPos] = '';
          } else if (activeDigitPos < 3) {
            next[activeDigitPos + 1] = '';
            setActiveDigitPos(activeDigitPos + 1);
          }
          return next;
        });
        return;
      }
      if (key === 'CLEAR') {
        setVerticalDigits(['', '', '', '']);
        setActiveDigitPos(3);
        return;
      }
      if (/^\d$/.test(key)) {
        setVerticalDigits((prev) => {
          const next = [...prev];
          next[activeDigitPos] = key;
          return next;
        });
        // Auto-move left (ones -> tens -> hundreds -> thousands) just like real vertical math!
        const expectedLen = currentQ.correctAnswer.length;
        const leftmostIdx = Math.max(0, 4 - expectedLen);
        if (activeDigitPos > leftmostIdx) {
          setActiveDigitPos(activeDigitPos - 1);
        }
      }
      return;
    }

    if (key === 'BACK') {
      setAnswerInput((s) => s.slice(0, -1));
    } else if (key === 'CLEAR') {
      setAnswerInput('');
    } else {
      setAnswerInput((s) => (s.length < 8 ? s + key : s));
    }
  };

  // ================= SETUP SCREEN =================
  if (phase === 'setup') {
    const masteredCount = progress?.correctQuestionIds.length ?? 0;
    return (
      <div className="paper-card rounded-3xl p-6 md:p-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-extrabold">
              📚 100 题专属题池 · 智能分层抽取
            </span>
            <h3 className="text-xl md:text-2xl font-black text-stone-800">{kpTitle} · 巩固闯关</h3>
            <p className="text-sm text-stone-600">
              本题库共内置 <strong>{pool.length}</strong> 道精选多题型题目（判断、选择、填空、互动操作、应用题），每次自动避开近期已掌握题，并优先穿插待消灭的历史错题！
            </p>
          </div>
          <div className="rounded-2xl bg-amber-50 border border-amber-200 px-5 py-3 text-center min-w-[140px]">
            <div className="text-xs font-bold text-amber-800">题池累计攻克</div>
            <div className="text-2xl font-black text-amber-600">
              {masteredCount} <span className="text-sm text-stone-500">/ {pool.length}</span>
            </div>
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="text-sm font-bold text-stone-700">选择本次抽取题量：</div>
          <div className="grid grid-cols-3 gap-3 max-w-md">
            {[
              { n: 5, label: '5 题', sub: '快速热身' },
              { n: 10, label: '10 题', sub: '标准巩固(推荐)' },
              { n: 20, label: '20 题', sub: '深度挑战' },
            ].map((item) => (
              <button
                key={item.n}
                type="button"
                onClick={() => setBatchSize(item.n)}
                className={`touch-btn p-3.5 rounded-2xl border-2 text-center transition ${
                  batchSize === item.n
                    ? 'border-amber-500 bg-amber-50 text-amber-900 shadow-sm'
                    : 'border-stone-200 bg-white text-stone-700 hover:border-amber-300'
                }`}
              >
                <div className="text-lg font-black">{item.label}</div>
                <div className="text-[11px] font-semibold text-stone-500">{item.sub}</div>
              </button>
            ))}
          </div>
        </div>

        {activeMistakesForKp.length > 0 && (
          <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm text-rose-900">
              💡 当前知识点有 <strong>{activeMistakesForKp.length}</strong> 道未消灭错题，本次抽题将自动为你穿插复习！
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => startStandardSession(batchSize)}
            className="touch-btn px-7 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-black text-base shadow-md inline-flex items-center gap-2"
          >
            开始抽取 {batchSize} 题闯关
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    );
  }

  // ================= SUMMARY SCREEN =================
  if (phase === 'summary') {
    const correctCount = results.filter((r) => r.isCorrect).length;
    const accuracy = Math.round((correctCount / Math.max(1, questions.length)) * 100);
    const wrongItems = results.filter((r) => !r.isCorrect);
    const uniqueMisIds = Array.from(
      new Set(wrongItems.map((w) => w.misconceptionId).filter(Boolean))
    ) as string[];
    const stars = accuracy >= 90 ? 3 : accuracy >= 70 ? 2 : 1;

    return (
      <div className="paper-card rounded-3xl p-6 md:p-8 space-y-6 animate-pop">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-3xl bg-amber-100 text-amber-600 mx-auto">
            <Trophy className="w-9 h-9" />
          </div>
          <h3 className="text-2xl font-black text-stone-800">
            {accuracy === 100
              ? '全对通关！你是数学小达人！'
              : accuracy >= 80
                ? '表现超棒！再接再厉！'
                : '练习完成！每道错题都是进步的台阶！'}
          </h3>
          <div className="flex justify-center gap-1.5 text-3xl">
            {[1, 2, 3].map((s) => (
              <span key={s} className={s <= stars ? 'opacity-100' : 'opacity-20'}>
                ⭐
              </span>
            ))}
          </div>
          <div className="inline-flex items-center gap-6 px-6 py-3 rounded-2xl bg-stone-50 border border-stone-200 text-sm font-bold">
            <span>
              答对：<strong className="text-emerald-600 text-lg">{correctCount}</strong> /{' '}
              {questions.length}
            </span>
            <span>
              正确率：<strong className="text-amber-600 text-lg">{accuracy}%</strong>
            </span>
          </div>
        </div>

        {/* Misconception Analysis Summary */}
        {uniqueMisIds.length > 0 && (
          <div className="rounded-2xl bg-rose-50/70 border border-rose-200 p-5 space-y-3">
            <h4 className="font-black text-rose-900 flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-rose-600" />
              本次错因智能诊断 &amp; 提分建议
            </h4>
            <div className="space-y-3">
              {uniqueMisIds.map((mid) => {
                const def = getMisconception(mid);
                const count = wrongItems.filter((w) => w.misconceptionId === mid).length;
                return (
                  <div key={mid} className="bg-white rounded-xl p-4 border border-rose-100 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-rose-700">{def.name}</span>
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700">
                        本次触发 {count} 次
                      </span>
                    </div>
                    <p className="text-sm text-stone-700">👧 给孩子：{def.kidTip}</p>
                    <p className="text-xs text-stone-500">👨‍👩‍👧 家长辅导：{def.parentGuidance}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Wrong Questions Quick Review */}
        {wrongItems.length > 0 && (
          <div className="space-y-2.5">
            <h4 className="font-bold text-stone-700 text-sm">本次错题（已自动收入本地错题本）：</h4>
            <div className="space-y-2">
              {wrongItems.map((item) => (
                <div
                  key={item.question.id}
                  className="rounded-xl bg-white border border-stone-200 p-3.5 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <div className="text-sm font-bold text-stone-800">{item.question.prompt}</div>
                    <div className="text-xs text-stone-500">
                      你的答案：<span className="text-rose-600 font-bold">{item.userAnswer}</span> ·
                      正确答案：
                      <span className="text-emerald-600 font-bold">
                        {item.question.correctAnswer}
                      </span>
                    </div>
                  </div>
                  {item.question.labPreset && (
                    <button
                      type="button"
                      onClick={() => onOpenLabWithPreset(item.question.labPreset!)}
                      className="touch-btn px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 text-xs font-bold inline-flex items-center gap-1"
                    >
                      <Wand2 className="w-3.5 h-3.5" />
                      去教具看演示
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          {wrongItems.length > 0 && (
            <button
              type="button"
              onClick={() => {
                const retryQs = wrongItems.map((w) => w.question);
                setQuestions(retryQs);
                setCurrentIdx(0);
                setResults([]);
                setPhase('playing');
                startedAtRef.current = Date.now();
                resetPerQuestionState(retryQs[0]);
              }}
              className="touch-btn px-5 py-3 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-bold text-sm inline-flex items-center gap-1.5 shadow-sm"
            >
              <RotateCcw className="w-4 h-4" />
              立刻重做本次 {wrongItems.length} 道错题
            </button>
          )}
          {mode === 'standard' ? (
            <button
              type="button"
              onClick={() => startStandardSession(batchSize)}
              className="touch-btn px-6 py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm shadow-sm"
            >
              再抽 {batchSize} 道新题继续练
            </button>
          ) : (
            onExitCustom && (
              <button
                type="button"
                onClick={onExitCustom}
                className="touch-btn px-6 py-3 rounded-2xl bg-stone-800 hover:bg-stone-900 text-white font-bold text-sm"
              >
                返回错题本
              </button>
            )
          )}
        </div>
      </div>
    );
  }

  // ================= PLAYING SCREEN =================
  if (!currentQ) return null;

  const isExistingMistake = Boolean(
    learner.mistakes[currentQ.id] && !learner.mistakes[currentQ.id].mastered
  );
  const diffBadge =
    currentQ.difficulty === 'basic'
      ? { label: '基础巩固', cls: 'bg-emerald-100 text-emerald-800' }
      : currentQ.difficulty === 'intermediate'
        ? { label: '进阶提升', cls: 'bg-sky-100 text-sky-800' }
        : { label: '易错挑战', cls: 'bg-purple-100 text-purple-800' };

  const kindLabel =
    currentQ.kind === 'judge'
      ? '概念判断'
      : currentQ.kind === 'choice'
        ? '选择题'
        : currentQ.kind === 'interactive'
          ? '动手操作题'
          : currentQ.kind === 'word'
            ? '生活应用题'
            : '填空题';

  const misInfo = feedback?.misconceptionId ? getMisconception(feedback.misconceptionId) : null;

  return (
    <div className="paper-card rounded-3xl p-5 md:p-7 space-y-5">
      <CelebrationBurst triggerKey={burst?.key ?? null} label={burst?.label} />
      {/* Progress Header */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-lg bg-stone-100 text-stone-700">
              第 {currentIdx + 1} / {questions.length} 题
            </span>
            <span className={`px-2.5 py-1 rounded-lg ${diffBadge.cls}`}>{diffBadge.label}</span>
            <span className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900">{kindLabel}</span>
            {isExistingMistake && (
              <span className="px-2.5 py-1 rounded-lg bg-rose-100 text-rose-700">
                🔥 历史错题复现
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => speakChinese(currentQ.prompt)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200"
          >
            <Volume2 className="w-3.5 h-3.5" />
            读题目
          </button>
        </div>
        <div className="w-full h-2.5 rounded-full bg-stone-100 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-300"
            style={{ width: `${((currentIdx + (feedback ? 1 : 0)) / questions.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Prompt */}
      <h3 className="text-lg md:text-xl font-black text-stone-800 leading-relaxed">
        {currentQ.prompt}
      </h3>

      {/* Optional Visual */}
      {currentQ.visual && <QuestionVisualCard visual={currentQ.visual} />}

      {/* === ANSWER INPUT AREAS BY QUESTION KIND === */}
      {(currentQ.kind === 'choice' || currentQ.kind === 'judge') && currentQ.options && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {currentQ.options.map((opt) => {
            const isSelected = answerInput === opt.value;
            const isCorrectOpt = opt.value === currentQ.correctAnswer;
            let btnStyle =
              'bg-white border-stone-200 hover:border-amber-400 hover:bg-amber-50/40 text-stone-800';
            if (feedback) {
              if (isCorrectOpt) {
                btnStyle = 'bg-emerald-50 border-emerald-500 text-emerald-900 ring-2 ring-emerald-200';
              } else if (isSelected && !feedback.isCorrect) {
                btnStyle = 'bg-rose-50 border-rose-500 text-rose-900';
              } else {
                btnStyle = 'bg-stone-50 border-stone-200 text-stone-400 opacity-65';
              }
            }
            return (
              <button
                key={opt.value}
                type="button"
                disabled={Boolean(feedback)}
                onClick={() => {
                  setAnswerInput(opt.value);
                  handleSubmit(opt.value);
                }}
                className={`touch-btn px-5 py-4 rounded-2xl border-2 text-left font-extrabold text-base md:text-lg transition flex items-center justify-between ${btnStyle}`}
              >
                <span>{opt.label}</span>
                {feedback && isCorrectOpt && <CheckCircle2 className="w-5 h-5 text-emerald-600" />}
                {feedback && isSelected && !feedback.isCorrect && (
                  <XCircle className="w-5 h-5 text-rose-600" />
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* INTERACTIVE: Shade Fraction */}
      {currentQ.kind === 'interactive' && currentQ.interactive?.kind === 'shade-fraction' && (
        <div className="rounded-2xl bg-[#FFFDF7] border-2 border-[#EAE2D3] p-5 flex flex-col items-center space-y-4">
          <div className="text-sm font-bold text-stone-600">
            👆 点击图形涂色，已涂{' '}
            <span className="text-amber-600 text-lg font-black">{shadedSlices.length}</span> /{' '}
            {currentQ.interactive.denominator} 份
          </div>
          <FractionSvg
            shape={currentQ.interactive.shape ?? 'pizza'}
            denominator={currentQ.interactive.denominator ?? 4}
            shadedIndices={shadedSlices}
            interactive={!feedback}
            onToggleIndex={(idx) =>
              setShadedSlices((prev) =>
                prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
              )
            }
            size={200}
          />
          {!feedback && (
            <button
              type="button"
              onClick={() => handleSubmit()}
              disabled={shadedSlices.length === 0}
              className="touch-btn px-7 py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 disabled:opacity-40 text-white font-black shadow-sm"
            >
              提交涂色结果（{shadedSlices.length}/{currentQ.interactive.denominator}）
            </button>
          )}
        </div>
      )}

      {/* INTERACTIVE: Vertical Column Fill */}
      {currentQ.kind === 'interactive' &&
        currentQ.interactive?.kind === 'vertical-fill' &&
        currentQ.interactive.a !== undefined &&
        currentQ.interactive.b !== undefined && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
            <div className="rounded-2xl bg-[#FFFDF7] border-2 border-[#EAE2D3] p-5 flex flex-col items-center">
              <div className="text-xs font-bold text-stone-500 mb-2">
                提示：从最右边「个位」开始填，填完自动跳到左一位！
              </div>
              <div className="font-mono text-3xl font-extrabold text-stone-800 w-[210px]">
                <div className="grid grid-cols-4 text-center text-xs font-sans font-bold mb-1">
                  <span className="text-purple-500">
                    {currentQ.correctAnswer.length >= 4 ? '千' : ''}
                  </span>
                  <span className="text-amber-600">百</span>
                  <span className="text-sky-600">十</span>
                  <span className="text-emerald-600">个</span>
                </div>
                <div className="grid grid-cols-4 text-center">
                  <span />
                  <span>{Math.floor(currentQ.interactive.a / 100) || ''}</span>
                  <span>{Math.floor((currentQ.interactive.a % 100) / 10)}</span>
                  <span>{currentQ.interactive.a % 10}</span>
                </div>
                <div className="grid grid-cols-4 text-center mt-1">
                  <span className="text-amber-600">{currentQ.interactive.op}</span>
                  <span>{Math.floor(currentQ.interactive.b / 100) || ''}</span>
                  <span>
                    {currentQ.interactive.b >= 10
                      ? Math.floor((currentQ.interactive.b % 100) / 10)
                      : ''}
                  </span>
                  <span>{currentQ.interactive.b % 10}</span>
                </div>
                <div className="border-t-4 border-stone-800 my-2" />
                <div className="grid grid-cols-4 gap-1.5">
                  {[0, 1, 2, 3].map((pos) => {
                    const needed = pos >= 4 - currentQ.correctAnswer.length;
                    if (!needed) return <span key={pos} />;
                    const isActive = activeDigitPos === pos && !feedback;
                    return (
                      <button
                        key={pos}
                        type="button"
                        disabled={Boolean(feedback)}
                        onClick={() => setActiveDigitPos(pos)}
                        className={`h-12 rounded-xl border-2 font-black text-2xl flex items-center justify-center transition ${
                          isActive
                            ? 'border-amber-500 bg-amber-50 text-amber-900 ring-2 ring-amber-200'
                            : 'border-stone-300 bg-white text-stone-800'
                        }`}
                      >
                        {verticalDigits[pos]}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {!feedback && (
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-2">
                  {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'CLEAR', '0', 'BACK'].map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => handleKeypadPress(k)}
                      className="touch-btn py-3 rounded-xl bg-white border-2 border-stone-200 hover:border-amber-400 active:scale-95 font-black text-lg text-stone-800 flex items-center justify-center"
                    >
                      {k === 'BACK' ? <Delete className="w-5 h-5" /> : k === 'CLEAR' ? '清空' : k}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => handleSubmit()}
                  disabled={!getComposedAnswer()}
                  className="touch-btn w-full py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-600 disabled:opacity-40 text-white font-black text-base shadow-sm"
                >
                  提交答案
                </button>
              </div>
            )}
          </div>
        )}

      {/* FILL / WORD: Input + Tablet Friendly Keypad */}
      {(currentQ.kind === 'fill' || currentQ.kind === 'word') && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              disabled={Boolean(feedback)}
              value={answerInput}
              onChange={(e) => setAnswerInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSubmit();
              }}
              placeholder={
                currentQ.answerFormat === 'fraction' ? '输入分数，例如 3/5' : '请输入数字答案'
              }
              className="flex-1 min-w-[200px] px-4 py-3.5 rounded-2xl border-2 border-stone-300 bg-white text-xl font-black text-stone-800 focus:outline-none focus:border-amber-500"
            />
            {currentQ.unitSuffix && (
              <span className="text-lg font-extrabold text-stone-600">{currentQ.unitSuffix}</span>
            )}
            {!feedback && (
              <button
                type="button"
                onClick={() => handleSubmit()}
                disabled={!answerInput.trim()}
                className="touch-btn px-7 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-600 disabled:opacity-40 text-white font-black text-base shadow-sm"
              >
                提交答案
              </button>
            )}
          </div>

          {!feedback && (
            <div className="flex flex-wrap gap-2">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => handleKeypadPress(d)}
                  className="touch-btn w-11 h-11 rounded-xl bg-white border border-stone-200 hover:border-amber-400 font-black text-lg text-stone-800"
                >
                  {d}
                </button>
              ))}
              {currentQ.answerFormat === 'fraction' && (
                <button
                  type="button"
                  onClick={() => handleKeypadPress('/')}
                  className="touch-btn px-4 h-11 rounded-xl bg-sky-50 border border-sky-300 font-black text-lg text-sky-800"
                >
                  /（分数线）
                </button>
              )}
              {currentQ.answerFormat === 'number' && (
                <button
                  type="button"
                  onClick={() => handleKeypadPress('.')}
                  className="touch-btn w-11 h-11 rounded-xl bg-sky-50 border border-sky-300 font-black text-lg text-sky-800"
                  title="小数点"
                >
                  .
                </button>
              )}
              <button
                type="button"
                onClick={() => handleKeypadPress('BACK')}
                className="touch-btn px-3 h-11 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-sm inline-flex items-center gap-1"
              >
                <Delete className="w-4 h-4" /> 退格
              </button>
            </div>
          )}
        </div>
      )}

      {/* === INSTANT FEEDBACK & MISCONCEPTION DIAGNOSIS PANEL === */}
      {feedback && (
        <div
          className={`rounded-2xl p-5 border-2 space-y-3 animate-pop ${
            feedback.isCorrect
              ? 'bg-emerald-50/90 border-emerald-300'
              : 'bg-rose-50/90 border-rose-300'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {feedback.isCorrect ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-600" />
              ) : (
                <XCircle className="w-6 h-6 text-rose-600" />
              )}
              <span
                className={`text-lg font-black ${
                  feedback.isCorrect ? 'text-emerald-900' : 'text-rose-900'
                }`}
              >
                {feedback.isCorrect
                  ? '回答正确！真棒！'
                  : `差一点哦！正确答案是：${currentQ.correctAnswer}${currentQ.unitSuffix ?? ''}`}
              </span>
            </div>

            {feedback.isCorrect && feedback.mistakeMasteredNow && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-600 text-white text-xs font-extrabold">
                <Sparkles className="w-3.5 h-3.5" />
                连续答对 2 次，这道错题已消灭！
              </span>
            )}
            {feedback.isCorrect &&
              !feedback.mistakeMasteredNow &&
              feedback.consecutiveCorrect === 1 && (
                <span className="px-3 py-1 rounded-full bg-amber-200 text-amber-900 text-xs font-extrabold">
                  错题巩固进度 1/2（下次再答对即消灭）
                </span>
              )}
          </div>

          {/* Misconception Diagnosis Box */}
          {!feedback.isCorrect && misInfo && (
            <div className="rounded-xl bg-white/95 border border-rose-200 p-4 space-y-2">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-lg bg-rose-100 text-rose-800 text-xs font-black">
                  错因自动诊断
                </span>
                <span className="font-extrabold text-rose-900 text-sm">{misInfo.name}</span>
              </div>
              <p className="text-sm text-stone-700 leading-relaxed">💡 {misInfo.kidTip}</p>
            </div>
          )}

          {/* Step-by-step Explanation */}
          <div className="text-sm text-stone-700 space-y-1">
            <div className="font-bold text-stone-800">分步解析：</div>
            {currentQ.explanation.map((line, i) => (
              <p key={i} className="leading-relaxed">
                • {line}
              </p>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            {currentQ.labPreset ? (
              <button
                type="button"
                onClick={() => onOpenLabWithPreset(currentQ.labPreset!)}
                className="touch-btn px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm inline-flex items-center gap-1.5 shadow-sm"
              >
                <Wand2 className="w-4 h-4" />
                用教具动态演示这题
              </button>
            ) : (
              <span />
            )}

            <button
              type="button"
              onClick={handleNext}
              className="touch-btn px-6 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-black text-sm inline-flex items-center gap-1.5 shadow-sm"
            >
              {currentIdx + 1 < questions.length ? '下一题' : '查看本次报告'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
