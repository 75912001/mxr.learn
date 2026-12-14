import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, Sparkles, Volume2, CheckCircle2 } from 'lucide-react';
import type { LabPreset, UnitDefinition } from '../../types/curriculum';
import { useLearning } from '../../context/LearningContext';
import { playFeedbackTone, speakEnglish } from '../../services/speech';
import { createSeededRandom, seededShuffle } from '../../engine/seededRandom';

interface SentenceSpellLabProps {
  unit: UnitDefinition;
  kpId: string;
  initialPreset?: LabPreset | null;
}

const ROLE_STYLES: Record<string, string> = {
  wh: 'bg-purple-100 border-purple-300 text-purple-800',
  subject: 'bg-amber-100 border-amber-300 text-amber-900',
  verb: 'bg-rose-100 border-rose-300 text-rose-800',
  prep: 'bg-teal-100 border-teal-300 text-teal-800',
  object: 'bg-sky-100 border-sky-300 text-sky-900',
  punct: 'bg-stone-100 border-stone-300 text-stone-700',
};

const VOWELS = new Set(['a', 'e', 'i', 'o', 'u']);

export const SentenceSpellLab: React.FC<SentenceSpellLabProps> = ({
  unit,
  kpId,
  initialPreset,
}) => {
  const { learner, markGuidedTaskCompleted } = useLearning();
  const [subMode, setSubMode] = useState<'sentence' | 'spell'>(
    initialPreset?.focusWord ? 'spell' : 'sentence'
  );

  // Sentence builder state
  const [patternIdx, setPatternIdx] = useState(0);
  const [placedIndexes, setPlacedIndexes] = useState<number[]>([]);
  const [sentenceFeedback, setSentenceFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [builtSentenceIds, setBuiltSentenceIds] = useState<Set<string>>(new Set());

  // Word speller state
  const spellableWords = useMemo(
    () => unit.vocab.filter((v) => /^[a-zA-Z]+$/.test(v.word)),
    [unit.vocab]
  );
  const [spellIdx, setSpellIdx] = useState(0);
  const [pickedLetterIndexes, setPickedLetterIndexes] = useState<number[]>([]);
  const [spellStatus, setSpellStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [spelledWords, setSpelledWords] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (initialPreset?.focusSentenceId) {
      const idx = unit.sentencePatterns.findIndex((p) => p.id === initialPreset.focusSentenceId);
      if (idx >= 0) {
        setSubMode('sentence');
        setPatternIdx(idx);
        setPlacedIndexes([]);
        setSentenceFeedback('idle');
      }
    } else if (initialPreset?.focusWord) {
      const idx = spellableWords.findIndex(
        (v) => v.word.toLowerCase() === initialPreset.focusWord?.toLowerCase()
      );
      if (idx >= 0) {
        setSubMode('spell');
        setSpellIdx(idx);
        setPickedLetterIndexes([]);
        setSpellStatus('idle');
      }
    }
  }, [initialPreset, unit.sentencePatterns, spellableWords]);

  const pattern = unit.sentencePatterns[patternIdx] ?? unit.sentencePatterns[0];
  const sentenceBank = useMemo(() => {
    const rng = createSeededRandom(`sent-lab:${pattern.id}`);
    const base = pattern.tokens.map((t, idx) => ({ ...t, origIdx: idx }));
    const extras = (pattern.distractorTokens ?? []).map((text, i) => ({
      text,
      role: 'verb' as const,
      origIdx: 100 + i,
    }));
    return seededShuffle([...base, ...extras], rng);
  }, [pattern]);

  const currentSpellWord = spellableWords[spellIdx] ?? spellableWords[0];
  const letterTiles = useMemo(() => {
    const clean = currentSpellWord.word.split('');
    const rng = createSeededRandom(`spell-lab:${unit.id}:${currentSpellWord.word}`);
    const extraPool = 'aeiourstlnmp'.split('').filter((c) => !currentSpellWord.word.toLowerCase().includes(c));
    const distractors = seededShuffle(extraPool, rng).slice(0, 2);
    return seededShuffle([...clean, ...distractors], rng);
  }, [unit.id, currentSpellWord]);

  const speak = (text: string) => {
    speakEnglish(text, {
      accent: learner.settings.accent,
      slow: learner.settings.slowSpeech,
    });
  };

  const handleToggleToken = (bankIdx: number) => {
    if (learner.settings.soundEnabled) playFeedbackTone('pop');
    setSentenceFeedback('idle');
    setPlacedIndexes((prev) =>
      prev.includes(bankIdx) ? prev.filter((i) => i !== bankIdx) : [...prev, bankIdx]
    );
  };

  const handleCheckSentence = () => {
    const built = placedIndexes
      .map((i) => sentenceBank[i].text)
      .join(' ')
      .replace(/\s+([?.!,])/g, '$1');
    if (built.toLowerCase() === pattern.fullSentence.toLowerCase()) {
      setSentenceFeedback('correct');
      if (learner.settings.soundEnabled) playFeedbackTone('success');
      speak(pattern.fullSentence);
      const nextSet = new Set(builtSentenceIds);
      nextSet.add(pattern.id);
      setBuiltSentenceIds(nextSet);
      if (nextSet.size >= Math.min(2, unit.sentencePatterns.length)) {
        markGuidedTaskCompleted(kpId, `${unit.id}-t3-build`);
      }
    } else {
      setSentenceFeedback('wrong');
      if (learner.settings.soundEnabled) playFeedbackTone('try-again');
    }
  };

  const handleToggleLetter = (tileIdx: number) => {
    if (learner.settings.soundEnabled) playFeedbackTone('pop');
    setSpellStatus('idle');
    if (pickedLetterIndexes.includes(tileIdx)) {
      setPickedLetterIndexes((prev) => prev.filter((i) => i !== tileIdx));
      return;
    }
    if (pickedLetterIndexes.length >= currentSpellWord.word.length) return;
    const next = [...pickedLetterIndexes, tileIdx];
    setPickedLetterIndexes(next);

    if (next.length === currentSpellWord.word.length) {
      const attempt = next.map((i) => letterTiles[i]).join('');
      if (attempt.toLowerCase() === currentSpellWord.word.toLowerCase()) {
        setSpellStatus('correct');
        if (learner.settings.soundEnabled) playFeedbackTone('success');
        speak(currentSpellWord.word);
        const nextSet = new Set(spelledWords);
        nextSet.add(currentSpellWord.word);
        setSpelledWords(nextSet);
        if (nextSet.size >= 2) {
          markGuidedTaskCompleted(kpId, `${unit.id}-t3-spell`);
        }
      } else {
        setSpellStatus('wrong');
        if (learner.settings.soundEnabled) playFeedbackTone('try-again');
      }
    }
  };

  return (
    <div className="space-y-4">
      {initialPreset?.note && (
        <div className="rounded-2xl bg-indigo-50 border border-indigo-200 px-4 py-3 text-sm font-bold text-indigo-800 flex items-center gap-2">
          <Sparkles className="w-4 h-4 shrink-0" />
          {initialPreset.note}
        </div>
      )}

      {/* Mode switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex bg-white border border-stone-200 p-1 rounded-2xl shadow-xs">
          <button
            type="button"
            onClick={() => setSubMode('sentence')}
            className={`touch-btn px-4 py-2 rounded-xl text-sm font-black transition ${
              subMode === 'sentence'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-stone-600 hover:bg-stone-50'
            }`}
          >
            🚂 磁吸造句轨道 ({builtSentenceIds.size}/{unit.sentencePatterns.length})
          </button>
          <button
            type="button"
            onClick={() => setSubMode('spell')}
            className={`touch-btn px-4 py-2 rounded-xl text-sm font-black transition ${
              subMode === 'spell'
                ? 'bg-rose-500 text-white shadow-xs'
                : 'text-stone-600 hover:bg-stone-50'
            }`}
          >
            🔤 四线三格拼写台 ({spelledWords.size} 词)
          </button>
        </div>
      </div>

      {subMode === 'sentence' ? (
        <div className="paper-card rounded-3xl p-5 space-y-4">
          {/* Pattern Selector */}
          <div className="flex flex-wrap gap-2">
            {unit.sentencePatterns.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setPatternIdx(idx);
                  setPlacedIndexes([]);
                  setSentenceFeedback('idle');
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 transition ${
                  idx === patternIdx
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white text-stone-700 border-stone-200 hover:border-indigo-300'
                }`}
              >
                句型 {idx + 1}：{p.zh}
                {builtSentenceIds.has(p.id) && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />}
              </button>
            ))}
          </div>

          <div className="rounded-2xl bg-indigo-50/70 border border-indigo-200 p-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-bold text-indigo-600">目标中文意思</div>
              <div className="text-lg font-black text-stone-800">{pattern.zh}</div>
              <div className="text-xs text-stone-600 mt-1">💡 {pattern.grammarTip}</div>
            </div>
            <button
              type="button"
              onClick={() => speak(pattern.fullSentence)}
              className="touch-btn px-3.5 py-2 rounded-xl bg-white border border-indigo-200 text-indigo-700 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-indigo-50"
            >
              <Volume2 className="w-4 h-4" />
              先听标准读音
            </button>
          </div>

          {/* Color Legend */}
          <div className="flex flex-wrap gap-2 text-[11px] font-bold">
            <span className="px-2 py-0.5 rounded-md bg-purple-100 text-purple-800">疑问词 Wh</span>
            <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900">主语 Subject</span>
            <span className="px-2 py-0.5 rounded-md bg-rose-100 text-rose-800">动词 Verb</span>
            <span className="px-2 py-0.5 rounded-md bg-teal-100 text-teal-800">介词/连词</span>
            <span className="px-2 py-0.5 rounded-md bg-sky-100 text-sky-900">宾语/修饰词</span>
          </div>

          {/* Magnetic Track */}
          <div className="min-h-[76px] rounded-2xl border-2 border-dashed border-indigo-300 bg-[#FAF9FF] p-3 flex flex-wrap items-center gap-2">
            {placedIndexes.length === 0 ? (
              <span className="text-xs font-bold text-stone-400 px-2">
                👇 点击下方彩色磁吸词块，按英文语序拼成完整句子（注意辨别干扰词哦！）
              </span>
            ) : (
              placedIndexes.map((bankIdx) => {
                const tok = sentenceBank[bankIdx];
                return (
                  <motion.button
                    layout
                    key={`placed-${bankIdx}`}
                    initial={{ scale: 0.85 }}
                    animate={{ scale: 1 }}
                    type="button"
                    onClick={() => handleToggleToken(bankIdx)}
                    className={`touch-btn px-3.5 py-2 rounded-xl border-2 english-display font-black text-base shadow-xs ${
                      ROLE_STYLES[tok.role] ?? ROLE_STYLES.object
                    }`}
                  >
                    {tok.text}
                  </motion.button>
                );
              })
            )}
          </div>

          {/* Word Bank */}
          <div className="flex flex-wrap gap-2.5">
            {sentenceBank.map((tok, idx) => {
              const used = placedIndexes.includes(idx);
              return (
                <motion.button
                  key={`${pattern.id}-${idx}`}
                  whileTap={{ scale: 0.93 }}
                  type="button"
                  disabled={used}
                  onClick={() => handleToggleToken(idx)}
                  className={`touch-btn px-4 py-2 rounded-xl border-2 english-display font-black text-base transition ${
                    used
                      ? 'opacity-30 border-stone-200 bg-stone-100 text-stone-400'
                      : `${ROLE_STYLES[tok.role] ?? ROLE_STYLES.object} hover:-translate-y-0.5 shadow-xs`
                  }`}
                >
                  {tok.text}
                </motion.button>
              );
            })}
          </div>

          {/* Action bar */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleCheckSentence}
              disabled={placedIndexes.length === 0}
              className="touch-btn px-5 py-2.5 rounded-2xl bg-indigo-600 text-white font-black text-sm hover:bg-indigo-700 disabled:opacity-40"
            >
              ✓ 检查语序并朗读
            </button>
            <button
              type="button"
              onClick={() => {
                setPlacedIndexes([]);
                setSentenceFeedback('idle');
              }}
              className="touch-btn px-4 py-2.5 rounded-2xl bg-white border border-stone-200 text-stone-600 font-bold text-sm inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" />
              重摆
            </button>
            {sentenceFeedback === 'correct' && (
              <span className="text-sm font-black text-emerald-700">
                🎉 太棒了！标准句型：{pattern.fullSentence}
              </span>
            )}
            {sentenceFeedback === 'wrong' && (
              <span className="text-sm font-bold text-rose-600">
                🤔 语序或干扰词有点小偏差，先点“先听标准读音”再调一调！
              </span>
            )}
          </div>
        </div>
      ) : (
        /* Word Speller Bench */
        <div className="paper-card rounded-3xl p-5 space-y-4">
          <div className="flex flex-wrap gap-2">
            {spellableWords.map((w, idx) => (
              <button
                key={w.word}
                type="button"
                onClick={() => {
                  setSpellIdx(idx);
                  setPickedLetterIndexes([]);
                  setSpellStatus('idle');
                  speak(w.word);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 transition ${
                  idx === spellIdx
                    ? 'bg-rose-500 text-white border-rose-500'
                    : 'bg-white text-stone-700 border-stone-200 hover:border-rose-300'
                }`}
              >
                <span>{w.emoji}</span>
                <span>{w.zh}</span>
                {spelledWords.has(w.word) && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />}
              </button>
            ))}
          </div>

          <div className="rounded-3xl bg-rose-50/50 border border-rose-200 p-5 text-center space-y-4">
            <div className="text-5xl">{currentSpellWord.emoji}</div>
            <div>
              <div className="text-xl font-black text-stone-800">{currentSpellWord.zh}</div>
              <div className="text-xs font-bold text-rose-600 mt-1">
                音标 {currentSpellWord.ipa}
                {currentSpellWord.phonicsChunks
                  ? ` · 拆音线索：${currentSpellWord.phonicsChunks.join(' - ')}`
                  : ''}
              </div>
            </div>

            <button
              type="button"
              onClick={() => speak(currentSpellWord.word)}
              className="touch-btn px-4 py-2 rounded-xl bg-white border border-rose-300 text-rose-700 text-xs font-black inline-flex items-center gap-1.5"
            >
              <Volume2 className="w-4 h-4" />
              听发音拼写
            </button>

            {/* Four-line slots */}
            <div className="four-line-grid rounded-2xl bg-white border border-stone-200 py-4 px-3 flex flex-wrap items-center justify-center gap-2">
              {currentSpellWord.word.split('').map((_, slotIdx) => {
                const tileIdx = pickedLetterIndexes[slotIdx];
                const char = tileIdx !== undefined ? letterTiles[tileIdx] : '';
                return (
                  <button
                    key={slotIdx}
                    type="button"
                    onClick={() => tileIdx !== undefined && handleToggleLetter(tileIdx)}
                    className={`w-11 h-12 rounded-xl border-2 english-display text-2xl font-black flex items-center justify-center transition ${
                      char
                        ? spellStatus === 'correct'
                          ? 'bg-emerald-100 border-emerald-500 text-emerald-800'
                          : spellStatus === 'wrong'
                            ? 'bg-rose-100 border-rose-500 text-rose-800'
                            : 'bg-amber-50 border-amber-400 text-stone-800'
                        : 'border-dashed border-stone-300 bg-stone-50/70 text-stone-300'
                    }`}
                  >
                    {char || '_'}
                  </button>
                );
              })}
            </div>

            {/* Letter Tiles */}
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {letterTiles.map((ch, idx) => {
                const used = pickedLetterIndexes.includes(idx);
                const isVowel = VOWELS.has(ch.toLowerCase());
                return (
                  <motion.button
                    key={`${currentSpellWord.word}-${idx}`}
                    whileTap={{ scale: 0.9 }}
                    type="button"
                    disabled={used}
                    onClick={() => handleToggleLetter(idx)}
                    className={`touch-btn w-12 h-12 rounded-2xl border-2 english-display text-xl font-black transition ${
                      used
                        ? 'opacity-25 bg-stone-100 border-stone-200 text-stone-400'
                        : isVowel
                          ? 'bg-rose-100 border-rose-300 text-rose-700 hover:bg-rose-200'
                          : 'bg-sky-100 border-sky-300 text-sky-800 hover:bg-sky-200'
                    }`}
                  >
                    {ch}
                  </motion.button>
                );
              })}
            </div>

            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setPickedLetterIndexes([]);
                  setSpellStatus('idle');
                }}
                className="touch-btn px-4 py-2 rounded-xl bg-white border border-stone-200 text-stone-600 text-xs font-bold inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                清空重写
              </button>
              {spellStatus === 'correct' && (
                <span className="text-sm font-black text-emerald-700">
                  🌟 拼对啦！{currentSpellWord.word}（{currentSpellWord.zh}）
                </span>
              )}
              {spellStatus === 'wrong' && (
                <span className="text-sm font-bold text-rose-600">
                  💡 顺序不太对哦，点一下已填字母可撤回！
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
