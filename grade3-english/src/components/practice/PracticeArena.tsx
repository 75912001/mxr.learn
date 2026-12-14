import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  FlaskConical,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react';
import type { LabPreset, Question } from '../../types/curriculum';
import { useLearning } from '../../context/LearningContext';
import { getMisconceptionById } from '../../engine/misconceptionAnalyzer';
import { playFeedbackTone, speakEnglish } from '../../services/speech';
import { SoundWaveSvg } from '../vector/SoundWaveSvg';
import { CelebrationBurst } from '../motion/CelebrationBurst';

interface PracticeArenaProps {
  questions: Question[];
  mode?: 'standard' | 'mistake-review';
  onOpenLabWithPreset?: (preset: LabPreset) => void;
  onComplete: (summary: {
    total: number;
    correct: number;
    accuracy: number;
    durationSec: number;
    misconceptionCounts: Record<string, number>;
  }) => void;
}

const KIND_LABELS: Record<Question['kind'], string> = {
  'listen-choice': '🎧 听音辨词',
  'phonics-choice': '🔤 拼读/词义选择',
  'dialogue-choice': '💬 情景对话应答',
  'spell-fill': '✏️ 磁吸拼写',
  'sentence-order': '🚂 连词成句',
  judge: '🔍 火眼金睛判断',
};

export const PracticeArena: React.FC<PracticeArenaProps> = ({
  questions,
  mode = 'standard',
  onOpenLabWithPreset,
  onComplete,
}) => {
  const { learner, recordQuestionAnswer } = useLearning();
  const [index, setIndex] = useState(0);
  const [selectedValue, setSelectedValue] = useState('');
  const [pickedChipIndexes, setPickedChipIndexes] = useState<number[]>([]);
  const [submitted, setSubmitted] = useState<{
    isCorrect: boolean;
    misconceptionId?: string;
    mistakeMasteredNow?: boolean;
    consecutiveCorrect?: number;
  } | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [misconceptionCounts, setMisconceptionCounts] = useState<Record<string, number>>({});
  const [startedAt] = useState(() => Date.now());
  const [burstKey, setBurstKey] = useState(0);

  const q = questions[index];

  useEffect(() => {
    setSelectedValue('');
    setPickedChipIndexes([]);
    setSubmitted(null);
    if (q?.audioText && learner.settings.autoReadEnglish && q.kind === 'listen-choice') {
      const timer = setTimeout(() => {
        speakEnglish(q.audioText!, {
          accent: learner.settings.accent,
          slow: learner.settings.slowSpeech,
          onStart: () => setSpeaking(true),
          onEnd: () => setSpeaking(false),
        });
      }, 260);
      return () => clearTimeout(timer);
    }
  }, [index, q?.id, q?.audioText, q?.kind, learner.settings.autoReadEnglish, learner.settings.accent, learner.settings.slowSpeech]);

  if (!q) {
    return (
      <div className="paper-card rounded-3xl p-8 text-center text-stone-500">
        当前没有可练习的题目。
      </div>
    );
  }

  const playAudio = (slowOverride?: boolean) => {
    if (!q.audioText) return;
    speakEnglish(q.audioText, {
      accent: learner.settings.accent,
      slow: slowOverride ?? learner.settings.slowSpeech,
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
    });
  };

  const getCurrentAnswer = (): string => {
    if (q.kind === 'sentence-order' && q.wordChips) {
      return pickedChipIndexes.map((i) => q.wordChips![i]).join(' ');
    }
    if (q.kind === 'spell-fill' && q.spellMeta && pickedChipIndexes.length > 0) {
      return pickedChipIndexes.map((i) => q.spellMeta!.letterPool[i]).join('');
    }
    return selectedValue;
  };

  const handleSubmit = (overrideAnswer?: string) => {
    if (submitted) return;
    const answer = (overrideAnswer ?? getCurrentAnswer()).trim();
    if (!answer) return;

    const res = recordQuestionAnswer(q, answer);
    setSubmitted(res);

    if (res.isCorrect) {
      setCorrectCount((c) => c + 1);
      setBurstKey((k) => k + 1);
      if (learner.settings.soundEnabled) playFeedbackTone('success');
    } else {
      if (learner.settings.soundEnabled) playFeedbackTone('try-again');
      if (res.misconceptionId) {
        setMisconceptionCounts((prev) => ({
          ...prev,
          [res.misconceptionId!]: (prev[res.misconceptionId!] ?? 0) + 1,
        }));
      }
    }
  };

  const handleNext = () => {
    if (index + 1 >= questions.length) {
      const durationSec = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
      const accuracy = Math.round((correctCount / questions.length) * 100);
      if (learner.settings.soundEnabled && accuracy >= 75) {
        playFeedbackTone('celebrate');
      }
      onComplete({
        total: questions.length,
        correct: correctCount,
        accuracy,
        durationSec,
        misconceptionCounts,
      });
      return;
    }
    setIndex((i) => i + 1);
  };

  const toggleChip = (idx: number) => {
    if (submitted) return;
    if (learner.settings.soundEnabled) playFeedbackTone('pop');
    setPickedChipIndexes((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const misconception = submitted?.misconceptionId
    ? getMisconceptionById(submitted.misconceptionId)
    : null;

  return (
    <div className="space-y-4">
      <CelebrationBurst triggerKey={burstKey} />

      {/* Progress bar */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-sky-100 text-sky-800 text-xs font-black">
            {KIND_LABELS[q.kind]}
          </span>
          {mode === 'mistake-review' && (
            <span className="px-2.5 py-1 rounded-full bg-rose-100 text-rose-700 text-xs font-black">
              错题消灭战
            </span>
          )}
        </div>
        <div className="text-xs font-black text-stone-500">
          第 {index + 1} / {questions.length} 题 · 已答对 {correctCount} 题
        </div>
      </div>

      <div className="h-2.5 rounded-full bg-stone-200 overflow-hidden">
        <motion.div
          className="h-full bg-gradient-to-r from-sky-500 to-indigo-500"
          animate={{ width: `${((index + (submitted ? 1 : 0)) / questions.length) * 100}%` }}
        />
      </div>

      {/* Main Question Card */}
      <div className="paper-card rounded-3xl p-5 md:p-6 space-y-5">
        <div className="space-y-2">
          <div className="text-lg md:text-xl font-black text-stone-800 whitespace-pre-line">
            {q.prompt}
          </div>
          {q.promptSub && <div className="text-xs font-semibold text-stone-500">{q.promptSub}</div>}
        </div>

        {/* Audio Player Bar */}
        {q.audioText && (
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => playAudio(false)}
              className="touch-btn px-5 py-2.5 rounded-2xl bg-gradient-to-r from-sky-500 to-blue-600 text-white font-black text-sm inline-flex items-center gap-2 shadow-sm hover:brightness-105"
            >
              <SoundWaveSvg active={speaking} className="w-5 h-5" />
              听英语发音
            </button>
            <button
              type="button"
              onClick={() => playAudio(true)}
              className="touch-btn px-4 py-2.5 rounded-2xl bg-sky-50 border border-sky-200 text-sky-800 font-bold text-xs inline-flex items-center gap-1.5 hover:bg-sky-100"
            >
              <Volume2 className="w-4 h-4" />
              慢速再听一遍
            </button>
          </div>
        )}

        {/* Dialogue Speech Bubble Visual */}
        {q.dialoguePrompt && (
          <div className="rounded-2xl bg-amber-50/70 border-2 border-amber-200 p-4 flex items-start gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white border border-amber-200 flex items-center justify-center text-2xl shrink-0">
              {q.dialoguePrompt.avatarEmoji}
            </div>
            <div>
              <div className="text-xs font-black text-amber-700">{q.dialoguePrompt.speakerName} 说：</div>
              <div className="english-display font-black text-lg text-stone-800 mt-0.5">
                “{q.dialoguePrompt.lineEn}”
              </div>
              {learner.settings.showChineseHint && q.dialoguePrompt.lineZh && (
                <div className="text-xs text-stone-500 mt-0.5">{q.dialoguePrompt.lineZh}</div>
              )}
            </div>
          </div>
        )}

        {/* Option-based Questions */}
        {q.options && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {q.options.map((opt) => {
              const isSelected = selectedValue === opt.value;
              const isRightOpt = opt.value === q.correctAnswer;
              let cardCls = 'border-stone-200 bg-white hover:border-sky-400 hover:bg-sky-50/40';
              if (submitted) {
                if (isRightOpt) cardCls = 'border-emerald-500 bg-emerald-50 text-emerald-900';
                else if (isSelected) cardCls = 'border-rose-400 bg-rose-50 text-rose-900';
                else cardCls = 'border-stone-200 bg-stone-50 opacity-60';
              } else if (isSelected) {
                cardCls = 'border-sky-500 bg-sky-50';
              }

              return (
                <button
                  key={opt.value}
                  type="button"
                  disabled={Boolean(submitted)}
                  onClick={() => {
                    setSelectedValue(opt.value);
                    handleSubmit(opt.value);
                  }}
                  className={`touch-btn rounded-2xl border-2 p-4 text-left transition flex items-center gap-3 ${cardCls}`}
                >
                  {opt.emoji && <span className="text-3xl shrink-0">{opt.emoji}</span>}
                  <div className="min-w-0">
                    <div className="english-display font-black text-base text-stone-800 break-words">
                      {opt.label}
                    </div>
                    {opt.subLabel && (
                      <div className="text-xs font-semibold text-stone-500 mt-0.5">
                        {opt.subLabel}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Interactive Letter-Tile Spelling */}
        {q.kind === 'spell-fill' && q.spellMeta && (
          <div className="space-y-4">
            <div className="flex items-center justify-center gap-3 text-center">
              <span className="text-5xl">{q.spellMeta.emoji}</span>
              <div className="text-left">
                <div className="text-lg font-black text-stone-800">{q.spellMeta.meaningZh}</div>
                <div className="text-xs font-bold text-stone-500">点击字母块拼出单词，再点提交</div>
              </div>
            </div>

            <div className="four-line-grid rounded-2xl bg-white border border-stone-200 py-4 px-3 flex flex-wrap items-center justify-center gap-2 min-h-[76px]">
              {q.correctAnswer.split('').map((_, slotIdx) => {
                const tileIdx = pickedChipIndexes[slotIdx];
                const ch = tileIdx !== undefined ? q.spellMeta!.letterPool[tileIdx] : '';
                return (
                  <button
                    key={slotIdx}
                    type="button"
                    disabled={Boolean(submitted)}
                    onClick={() => tileIdx !== undefined && toggleChip(tileIdx)}
                    className={`w-11 h-12 rounded-xl border-2 english-display text-2xl font-black flex items-center justify-center ${
                      ch
                        ? 'bg-amber-50 border-amber-400 text-stone-800'
                        : 'border-dashed border-stone-300 bg-stone-50 text-stone-300'
                    }`}
                  >
                    {ch || '_'}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              {q.spellMeta.letterPool.map((ch, idx) => {
                const used = pickedChipIndexes.includes(idx);
                return (
                  <button
                    key={`${q.id}-l-${idx}`}
                    type="button"
                    disabled={used || Boolean(submitted)}
                    onClick={() => toggleChip(idx)}
                    className={`touch-btn w-12 h-12 rounded-2xl border-2 english-display text-xl font-black transition ${
                      used
                        ? 'opacity-25 bg-stone-100 border-stone-200 text-stone-400'
                        : 'bg-sky-50 border-sky-300 text-sky-900 hover:bg-sky-100'
                    }`}
                  >
                    {ch}
                  </button>
                );
              })}
            </div>

            {!submitted && (
              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setPickedChipIndexes([])}
                  className="touch-btn px-4 py-2 rounded-xl border border-stone-200 text-stone-600 text-xs font-bold inline-flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> 重摆
                </button>
                <button
                  type="button"
                  disabled={pickedChipIndexes.length === 0}
                  onClick={() => handleSubmit()}
                  className="touch-btn px-6 py-2.5 rounded-2xl bg-sky-600 text-white font-black text-sm disabled:opacity-40"
                >
                  提交拼写
                </button>
              </div>
            )}
          </div>
        )}

        {/* Interactive Sentence Ordering */}
        {q.kind === 'sentence-order' && q.wordChips && (
          <div className="space-y-4">
            <div className="min-h-[72px] rounded-2xl border-2 border-dashed border-indigo-300 bg-indigo-50/40 p-3 flex flex-wrap items-center gap-2">
              {pickedChipIndexes.length === 0 ? (
                <span className="text-xs font-bold text-stone-400">
                  👇 按顺序点击下方英文词块，排成完整句子
                </span>
              ) : (
                pickedChipIndexes.map((idx) => (
                  <button
                    key={`ord-${idx}`}
                    type="button"
                    disabled={Boolean(submitted)}
                    onClick={() => toggleChip(idx)}
                    className="touch-btn px-3.5 py-2 rounded-xl bg-indigo-600 text-white english-display font-black text-base shadow-xs"
                  >
                    {q.wordChips![idx]}
                  </button>
                ))
              )}
            </div>

            <div className="flex flex-wrap gap-2.5">
              {q.wordChips.map((chip, idx) => {
                const used = pickedChipIndexes.includes(idx);
                return (
                  <button
                    key={`${q.id}-w-${idx}`}
                    type="button"
                    disabled={used || Boolean(submitted)}
                    onClick={() => toggleChip(idx)}
                    className={`touch-btn px-4 py-2 rounded-xl border-2 english-display font-black text-base transition ${
                      used
                        ? 'opacity-25 bg-stone-100 border-stone-200 text-stone-400'
                        : 'bg-white border-indigo-200 text-indigo-900 hover:bg-indigo-50'
                    }`}
                  >
                    {chip}
                  </button>
                );
              })}
            </div>

            {!submitted && (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setPickedChipIndexes([])}
                  className="touch-btn px-4 py-2 rounded-xl border border-stone-200 text-stone-600 text-xs font-bold inline-flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> 清空重排
                </button>
                <button
                  type="button"
                  disabled={pickedChipIndexes.length !== q.wordChips.length}
                  onClick={() => handleSubmit()}
                  className="touch-btn px-6 py-2.5 rounded-2xl bg-indigo-600 text-white font-black text-sm disabled:opacity-40"
                >
                  提交句子
                </button>
              </div>
            )}
          </div>
        )}

        {/* Instant Feedback & Misconception Explanation */}
        {submitted && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={`rounded-2xl p-4 border-2 space-y-3 ${
              submitted.isCorrect
                ? 'bg-emerald-50 border-emerald-300'
                : 'bg-rose-50 border-rose-300'
            }`}
          >
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2 font-black text-base">
                {submitted.isCorrect ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    <span className="text-emerald-800">
                      答对啦！Great job!
                      {submitted.mistakeMasteredNow && ' 🎉 这道错题已连续答对 2 次，成功消灭！'}
                      {!submitted.mistakeMasteredNow &&
                        mode === 'mistake-review' &&
                        submitted.consecutiveCorrect === 1 &&
                        '（已掌握 1/2，再对一次彻底消灭！）'}
                    </span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 text-rose-600" />
                    <span className="text-rose-800">
                      差一点点！正确答案：<span className="english-display">{q.correctAnswer}</span>
                    </span>
                  </>
                )}
              </div>

              {q.audioText && (
                <button
                  type="button"
                  onClick={() => playAudio(true)}
                  className="px-3 py-1 rounded-xl bg-white border border-stone-200 text-xs font-bold text-stone-700 inline-flex items-center gap-1"
                >
                  <Volume2 className="w-3.5 h-3.5 text-sky-600" />
                  听标准发音
                </button>
              )}
            </div>

            <div className="space-y-1 text-sm text-stone-700">
              {q.explanation.map((line, i) => (
                <div key={i}>• {line}</div>
              ))}
            </div>

            {!submitted.isCorrect && misconception && (
              <div className="rounded-xl bg-white/90 border border-rose-200 p-3 space-y-1.5">
                <div className="text-xs font-black text-rose-700">
                  🩺 错因诊断：{misconception.name}
                </div>
                <div className="text-xs text-stone-600">💡 小秘籍：{misconception.kidTip}</div>
                {onOpenLabWithPreset && (
                  <button
                    type="button"
                    onClick={() => onOpenLabWithPreset(q.labPreset)}
                    className="mt-1 px-3 py-1.5 rounded-xl bg-amber-100 text-amber-900 text-xs font-black inline-flex items-center gap-1.5 hover:bg-amber-200"
                  >
                    <FlaskConical className="w-3.5 h-3.5" />
                    回矢量实验室演练这道题
                  </button>
                )}
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleNext}
                className="touch-btn px-6 py-2.5 rounded-2xl bg-stone-900 text-white font-black text-sm inline-flex items-center gap-2 hover:bg-stone-800"
              >
                {index + 1 >= questions.length ? '查看本轮成绩' : '下一题'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};
