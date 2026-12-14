import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Volume2, Wand2, CheckCircle2 } from 'lucide-react';
import type { LabPreset, UnitDefinition } from '../../types/curriculum';
import { useLearning } from '../../context/LearningContext';
import { playFeedbackTone, speakEnglish } from '../../services/speech';
import { SoundWaveSvg } from '../vector/SoundWaveSvg';

interface PhonicsWordLabProps {
  unit: UnitDefinition;
  kpId: string;
  initialPreset?: LabPreset | null;
}

const VOWELS = new Set(['a', 'e', 'i', 'o', 'u']);

export const PhonicsWordLab: React.FC<PhonicsWordLabProps> = ({ unit, kpId, initialPreset }) => {
  const { learner, markGuidedTaskCompleted } = useLearning();
  const [selectedRuleIdx, setSelectedRuleIdx] = useState(0);
  const [selectedWordIdx, setSelectedWordIdx] = useState(0);
  const [litChunks, setLitChunks] = useState<number[]>([]);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [visitedRuleSymbols, setVisitedRuleSymbols] = useState<Set<string>>(new Set());
  const [blendedCount, setBlendedCount] = useState(0);
  const [magicStates, setMagicStates] = useState<Record<number, boolean>>({});

  useEffect(() => {
    if (initialPreset?.focusRuleSymbol) {
      const idx = unit.phonicsRules.findIndex((r) => r.symbol === initialPreset.focusRuleSymbol);
      if (idx >= 0) setSelectedRuleIdx(idx);
    }
    if (initialPreset?.focusWord) {
      const idx = unit.vocab.findIndex(
        (v) => v.word.toLowerCase() === initialPreset.focusWord?.toLowerCase()
      );
      if (idx >= 0) {
        setSelectedWordIdx(idx);
        setLitChunks([]);
      }
    }
  }, [initialPreset, unit]);

  const activeRule = unit.phonicsRules[selectedRuleIdx] ?? unit.phonicsRules[0];
  const activeWord = unit.vocab[selectedWordIdx] ?? unit.vocab[0];
  const chunks = activeWord.phonicsChunks ?? activeWord.word.split('');

  const task1Id = `${unit.id}-t1-sound`;
  const task1AltId = `${unit.id}-t1-magic`;
  const task2Id = `${unit.id}-t1-blend`;

  const speak = (text: string, id: string, forceSlow?: boolean) => {
    speakEnglish(text, {
      accent: learner.settings.accent,
      slow: forceSlow ?? learner.settings.slowSpeech,
      onStart: () => setSpeakingId(id),
      onEnd: () => setSpeakingId((cur) => (cur === id ? null : cur)),
    });
  };

  const handleRuleClick = (idx: number) => {
    const rule = unit.phonicsRules[idx];
    setSelectedRuleIdx(idx);
    const nextVisited = new Set(visitedRuleSymbols);
    nextVisited.add(rule.symbol);
    setVisitedRuleSymbols(nextVisited);
    speak(rule.chant.replace(/\/[^/]+\//g, ''), `rule-${rule.symbol}`);

    if (nextVisited.size >= unit.phonicsRules.length) {
      markGuidedTaskCompleted(kpId, unit.term === 'grade3-up' ? task1Id : task1AltId);
    }
  };

  const handleToggleMagicPair = (pairIdx: number, shortWord: string, longWord: string) => {
    const nextOn = !magicStates[pairIdx];
    setMagicStates((prev) => ({ ...prev, [pairIdx]: nextOn }));
    if (learner.settings.soundEnabled) playFeedbackTone('pop');
    speak(nextOn ? longWord : shortWord, `magic-${pairIdx}`);
    markGuidedTaskCompleted(kpId, task1AltId);
  };

  const handleTapChunk = (idx: number, chunk: string) => {
    if (learner.settings.soundEnabled) playFeedbackTone('pop');
    const cleanSpeak = chunk.replace('_e', '');
    speak(cleanSpeak, `chunk-${idx}`, true);
    setLitChunks((prev) => (prev.includes(idx) ? prev : [...prev, idx]));
  };

  const handleBlendWholeWord = () => {
    setLitChunks(chunks.map((_, i) => i));
    if (learner.settings.soundEnabled) playFeedbackTone('success');
    speak(activeWord.word, `blend-${activeWord.word}`);
    const nextCount = blendedCount + 1;
    setBlendedCount(nextCount);
    if (nextCount >= 2) {
      markGuidedTaskCompleted(kpId, task2Id);
    }
  };

  return (
    <div className="space-y-5">
      {initialPreset?.note && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm font-bold text-amber-800 flex items-center gap-2">
          <Sparkles className="w-4 h-4 shrink-0" />
          {initialPreset.note}
        </div>
      )}

      {/* 1. Phonics Rule Cards */}
      <div className="paper-card rounded-3xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-black text-lg text-stone-800 flex items-center gap-2">
              🎵 自然拼读规律卡片（Phonics Studio）
            </h3>
            <p className="text-xs text-stone-500 mt-0.5">
              依次点击每张拼读卡听歌谣与例词；玫红色标注元音音素，天空蓝标注辅音。
            </p>
          </div>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-sky-50 text-sky-700 border border-sky-200">
            已探索 {visitedRuleSymbols.size}/{unit.phonicsRules.length} 组规则
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {unit.phonicsRules.map((rule, idx) => {
            const active = idx === selectedRuleIdx;
            const visited = visitedRuleSymbols.has(rule.symbol);
            return (
              <button
                key={rule.symbol}
                type="button"
                onClick={() => handleRuleClick(idx)}
                className={`touch-btn rounded-2xl p-3 text-left border-2 transition relative ${
                  active
                    ? 'border-violet-500 bg-violet-50 shadow-sm'
                    : 'border-stone-200 bg-white hover:border-violet-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="english-display text-2xl font-black text-violet-700">
                    {rule.symbol}
                  </span>
                  {visited && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                </div>
                <div className="text-xs font-extrabold text-rose-600 mt-0.5">{rule.sound}</div>
                <div className="text-[11px] text-stone-500 truncate mt-1">{rule.label}</div>
              </button>
            );
          })}
        </div>

        {/* Active Rule Detail */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeRule.symbol}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="rounded-2xl bg-gradient-to-br from-violet-50/70 to-amber-50/50 border border-violet-200/70 p-4 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-black text-stone-800 text-base">
                  {activeRule.label} <span className="text-rose-600 ml-1">{activeRule.sound}</span>
                </div>
                <div className="text-sm text-stone-600 mt-1">💡 {activeRule.tip}</div>
              </div>
              <button
                type="button"
                onClick={() =>
                  speak(activeRule.chant.replace(/\/[^/]+\//g, ''), `chant-${activeRule.symbol}`)
                }
                className="touch-btn px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-bold inline-flex items-center gap-2 hover:bg-violet-700 transition"
              >
                <SoundWaveSvg active={speakingId === `chant-${activeRule.symbol}`} className="w-4 h-4" />
                播放拼读歌谣
              </button>
            </div>

            <div className="rounded-xl bg-white/90 border border-violet-100 px-3.5 py-2 text-sm font-bold text-violet-800 english-display">
              🎶 {activeRule.chant}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {activeRule.exampleWords.map((ex) => (
                <button
                  key={ex.word}
                  type="button"
                  onClick={() => speak(ex.word, `ex-${ex.word}`)}
                  className="touch-btn rounded-2xl bg-white border border-stone-200 hover:border-violet-400 p-3 flex flex-col items-center gap-1 transition active:scale-95"
                >
                  <span className="text-2xl">{ex.emoji}</span>
                  <span className="english-display font-black text-lg text-stone-800">{ex.word}</span>
                  <span className="text-xs text-stone-500 font-semibold">{ex.zh}</span>
                  <span className="text-[11px] font-bold text-violet-600 inline-flex items-center gap-1">
                    <Volume2 className="w-3 h-3" /> 点读
                  </span>
                </button>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Magic-e / Hard-Soft Vector Transformation Stage (Term 2) */}
        {activeRule.contrastPairs && activeRule.contrastPairs.length > 0 && (
          <div className="rounded-2xl bg-gradient-to-r from-indigo-50 via-purple-50 to-pink-50 border-2 border-purple-200 p-4 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="font-black text-purple-900 text-sm flex items-center gap-1.5">
                <Wand2 className="w-4 h-4 text-purple-600" />
                矢量变音魔法舞台（点击卡片切换对比发音！）
              </div>
              <span className="text-xs font-bold text-purple-600">
                ✨ 观察词形变化与音标如何瞬间变身
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {activeRule.contrastPairs.map((pair, pIdx) => {
                const isMagic = Boolean(magicStates[pIdx]);
                return (
                  <motion.button
                    key={pair.shortWord}
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => handleToggleMagicPair(pIdx, pair.shortWord, pair.longWord)}
                    className={`rounded-2xl p-4 border-2 text-center transition relative overflow-hidden ${
                      isMagic
                        ? 'bg-gradient-to-br from-purple-600 to-indigo-600 text-white border-purple-700 shadow-md'
                        : 'bg-white text-stone-800 border-purple-200 hover:border-purple-400'
                    }`}
                  >
                    <svg viewBox="0 0 180 42" className="w-full h-10 mb-1">
                      {isMagic && (
                        <motion.path
                          d="M138 30 Q90 -2 54 26"
                          fill="none"
                          stroke="#FDE047"
                          strokeWidth="3"
                          strokeDasharray="4 4"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 0.45 }}
                        />
                      )}
                      <text
                        x="90"
                        y="32"
                        textAnchor="middle"
                        fill={isMagic ? '#FFFFFF' : '#1F2937'}
                        fontSize="26"
                        fontWeight="900"
                        className="english-display"
                      >
                        {isMagic ? pair.longWord : pair.shortWord}
                      </text>
                    </svg>
                    <div className={`text-xs font-extrabold ${isMagic ? 'text-amber-200' : 'text-rose-600'}`}>
                      {isMagic ? pair.longIpa : pair.shortIpa}
                    </div>
                    <div className={`text-xs font-semibold mt-1 ${isMagic ? 'text-purple-100' : 'text-stone-500'}`}>
                      {isMagic ? pair.longZh : pair.shortZh}
                    </div>
                    <div
                      className={`mt-2 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        isMagic ? 'bg-white/20 text-white' : 'bg-purple-100 text-purple-700'
                      }`}
                    >
                      <Wand2 className="w-3 h-3" />
                      {isMagic ? '再点变回原形' : `点我变身 ${pair.longWord}`}
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 2. Phoneme Blending Machine on 4-line Handwriting Guide */}
      <div className="paper-card rounded-3xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-black text-lg text-stone-800">🧩 音素拆拼机与四线三格词卡</h3>
            <p className="text-xs text-stone-500 mt-0.5">
              先选一个本单元单词，逐个点击音素色块听拆音，再点“合体朗读”！
            </p>
          </div>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            已完成拼读合体：{blendedCount} 次
          </span>
        </div>

        {/* Word selector pills */}
        <div className="flex flex-wrap gap-2">
          {unit.vocab.map((v, idx) => (
            <button
              key={v.word}
              type="button"
              onClick={() => {
                setSelectedWordIdx(idx);
                setLitChunks([]);
                speak(v.word, `pick-${v.word}`);
              }}
              className={`touch-btn px-3 py-1.5 rounded-xl text-sm font-bold border transition inline-flex items-center gap-1.5 ${
                idx === selectedWordIdx
                  ? 'bg-amber-500 text-white border-amber-500 shadow-xs'
                  : 'bg-white text-stone-700 border-stone-200 hover:border-amber-300'
              }`}
            >
              <span>{v.emoji}</span>
              <span className="english-display">{v.word}</span>
            </button>
          ))}
        </div>

        {/* Interactive Blending Track */}
        <div className="rounded-3xl bg-[#FFFDF8] border-2 border-amber-200 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="text-4xl">{activeWord.emoji}</span>
              <div>
                <div className="text-sm font-black text-stone-700">
                  {activeWord.zh} <span className="text-rose-600 ml-1">{activeWord.ipa}</span>
                </div>
                <div className="text-xs text-stone-500 mt-0.5">
                  例句：{activeWord.sampleSentence}（{activeWord.sampleZh}）
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => speak(activeWord.sampleSentence, `sample-${activeWord.word}`)}
              className="touch-btn px-3.5 py-2 rounded-xl bg-sky-100 text-sky-800 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-sky-200"
            >
              <Volume2 className="w-4 h-4" />
              听例句
            </button>
          </div>

          {/* Clickable Phoneme Blocks */}
          <div className="flex flex-wrap items-center justify-center gap-3 py-2">
            {chunks.map((chunk, idx) => {
              const isLit = litChunks.includes(idx);
              const isMagicE = chunk.includes('_e');
              const isVowel = !isMagicE && VOWELS.has(chunk[0]?.toLowerCase() ?? '');
              const colorCls = isMagicE
                ? 'border-purple-400 bg-purple-100 text-purple-800'
                : isVowel
                  ? 'border-rose-400 bg-rose-100 text-rose-700'
                  : 'border-sky-400 bg-sky-100 text-sky-800';
              return (
                <motion.button
                  key={`${activeWord.word}-${idx}`}
                  type="button"
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.92 }}
                  animate={isLit ? { scale: [1, 1.12, 1] } : undefined}
                  onClick={() => handleTapChunk(idx, chunk)}
                  className={`touch-btn min-w-[64px] px-4 py-3 rounded-2xl border-2 english-display text-2xl font-black shadow-xs transition ${colorCls} ${
                    isLit ? 'ring-4 ring-amber-300/70' : 'opacity-85'
                  }`}
                >
                  {chunk.replace('_e', '·e')}
                </motion.button>
              );
            })}
          </div>

          {/* 4-Line Handwriting Guide Showcase */}
          <div className="four-line-grid rounded-2xl bg-white border border-stone-200 py-4 px-6 flex items-center justify-center">
            <motion.div
              key={activeWord.word}
              initial={{ opacity: 0.5, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="english-display text-4xl md:text-5xl font-black text-stone-800 tracking-wider"
            >
              {activeWord.word}
            </motion.div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleBlendWholeWord}
              className="touch-btn px-6 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-black text-sm inline-flex items-center gap-2 shadow-sm hover:brightness-105 transition"
            >
              <SoundWaveSvg active={speakingId === `blend-${activeWord.word}`} className="w-5 h-5" />
              合体朗读 {activeWord.word}
            </button>
            <button
              type="button"
              onClick={() => speak(activeWord.word, `slow-${activeWord.word}`, true)}
              className="touch-btn px-4 py-2.5 rounded-2xl bg-white border border-stone-300 text-stone-700 font-bold text-sm hover:bg-stone-50"
            >
              🐢 慢速细听
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
