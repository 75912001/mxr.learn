import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Mic, Play, Square, Theater, Volume2, CheckCircle2, Sparkles } from 'lucide-react';
import type { LabPreset, UnitDefinition } from '../../types/curriculum';
import { useLearning } from '../../context/LearningContext';
import {
  isSpeechRecognitionSupported,
  playFeedbackTone,
  speakEnglish,
  startEnglishListening,
  stopSpeaking,
  type SpeechCheckResult,
} from '../../services/speech';
import { SoundWaveSvg } from '../vector/SoundWaveSvg';

interface DialogueStageLabProps {
  unit: UnitDefinition;
  kpId: string;
  initialPreset?: LabPreset | null;
}

const VectorCharacterAvatar: React.FC<{
  emoji: string;
  name: string;
  speaking: boolean;
  accent: string;
  align: 'left' | 'right';
}> = ({ emoji, name, speaking, accent, align }) => (
  <div className="flex flex-col items-center gap-1.5">
    <motion.div
      animate={speaking ? { y: [0, -6, 0], scale: [1, 1.06, 1] } : { y: 0, scale: 1 }}
      transition={speaking ? { repeat: Infinity, duration: 0.65 } : undefined}
      className="relative"
    >
      <svg viewBox="0 0 92 92" className="w-20 h-20 md:w-24 md:h-24">
        <circle
          cx="46"
          cy="46"
          r="40"
          fill={speaking ? `${accent}26` : '#F5F5F4'}
          stroke={speaking ? accent : '#D6D3D1'}
          strokeWidth={speaking ? '4' : '2.5'}
        />
        <text x="46" y="57" textAnchor="middle" fontSize="36">
          {emoji}
        </text>
        {/* Animated sound arcs when speaking */}
        {speaking && (
          <motion.path
            d={align === 'left' ? 'M82 36 Q90 46 82 56' : 'M10 36 Q2 46 10 56'}
            fill="none"
            stroke={accent}
            strokeWidth="3.5"
            strokeLinecap="round"
            animate={{ opacity: [0.2, 1, 0.2] }}
            transition={{ repeat: Infinity, duration: 0.6 }}
          />
        )}
      </svg>
    </motion.div>
    <span className="px-2.5 py-0.5 rounded-full bg-white border border-stone-200 text-xs font-black text-stone-700">
      {name}
    </span>
  </div>
);

export const DialogueStageLab: React.FC<DialogueStageLabProps> = ({
  unit,
  kpId,
  initialPreset,
}) => {
  const { learner, markGuidedTaskCompleted } = useLearning();
  const [sceneIdx, setSceneIdx] = useState(0);
  const [mode, setMode] = useState<'watch' | 'roleplay'>('watch');
  const [activeLineIdx, setActiveLineIdx] = useState<number>(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const [solvedLines, setSolvedLines] = useState<Record<number, boolean>>({});
  const [wrongChoiceMsg, setWrongChoiceMsg] = useState<string | null>(null);
  const [listeningIdx, setListeningIdx] = useState<number | null>(null);
  const [speechCheck, setSpeechCheck] = useState<Record<number, SpeechCheckResult | { error: string }>>({});
  const autoPlayAbortRef = useRef(false);
  const stopMicRef = useRef<(() => void) | null>(null);

  const scene = unit.dialogues[sceneIdx] ?? unit.dialogues[0];
  const speakerA = scene.lines.find((l) => l.speaker === 'A') ?? scene.lines[0];
  const speakerB = scene.lines.find((l) => l.speaker === 'B') ?? scene.lines[1] ?? scene.lines[0];
  const activeLine = scene.lines[activeLineIdx] ?? scene.lines[0];

  useEffect(() => {
    return () => {
      autoPlayAbortRef.current = true;
      stopSpeaking();
      stopMicRef.current?.();
    };
  }, []);

  const playSingleLine = (idx: number) => {
    autoPlayAbortRef.current = true;
    setIsAutoPlaying(false);
    const line = scene.lines[idx];
    if (!line) return;
    setActiveLineIdx(idx);
    speakEnglish(line.en, {
      accent: learner.settings.accent,
      slow: learner.settings.slowSpeech,
      pitch: line.speaker === 'A' ? 1.08 : 0.94,
    });
  };

  const handleAutoPlay = () => {
    if (isAutoPlaying) {
      autoPlayAbortRef.current = true;
      setIsAutoPlaying(false);
      stopSpeaking();
      return;
    }
    autoPlayAbortRef.current = false;
    setIsAutoPlaying(true);

    const runStep = (idx: number) => {
      if (autoPlayAbortRef.current || idx >= scene.lines.length) {
        setIsAutoPlaying(false);
        if (!autoPlayAbortRef.current && idx >= scene.lines.length) {
          markGuidedTaskCompleted(kpId, `${unit.id}-t2-play`);
          if (learner.settings.soundEnabled) playFeedbackTone('success');
        }
        return;
      }
      const line = scene.lines[idx];
      setActiveLineIdx(idx);
      speakEnglish(line.en, {
        accent: learner.settings.accent,
        slow: learner.settings.slowSpeech,
        pitch: line.speaker === 'A' ? 1.08 : 0.94,
        onEnd: () => {
          setTimeout(() => runStep(idx + 1), 350);
        },
      });
    };

    runStep(0);
  };

  const handleRoleChoice = (lineIdx: number, chosen: string, correct: string) => {
    if (chosen === correct) {
      setWrongChoiceMsg(null);
      setSolvedLines((prev) => ({ ...prev, [lineIdx]: true }));
      setActiveLineIdx(lineIdx);
      if (learner.settings.soundEnabled) playFeedbackTone('success');
      speakEnglish(correct, {
        accent: learner.settings.accent,
        slow: learner.settings.slowSpeech,
        pitch: 0.95,
      });
      markGuidedTaskCompleted(kpId, `${unit.id}-t2-role`);
    } else {
      if (learner.settings.soundEnabled) playFeedbackTone('try-again');
      setWrongChoiceMsg('再听听上一句对方问了什么关键词，选一句最搭的回应哦！');
    }
  };

  const handleMicPractice = (lineIdx: number, targetEn: string) => {
    if (listeningIdx === lineIdx) {
      stopMicRef.current?.();
      setListeningIdx(null);
      return;
    }
    stopSpeaking();
    setListeningIdx(lineIdx);
    stopMicRef.current = startEnglishListening(
      targetEn,
      learner.settings.accent,
      (res) => {
        setListeningIdx(null);
        setSpeechCheck((prev) => ({ ...prev, [lineIdx]: res }));
        if (learner.settings.soundEnabled) {
          playFeedbackTone(res.matched ? 'success' : 'try-again');
        }
      },
      (msg) => {
        setListeningIdx(null);
        setSpeechCheck((prev) => ({ ...prev, [lineIdx]: { error: msg } }));
      }
    );
  };

  return (
    <div className="space-y-4">
      {initialPreset?.note && (
        <div className="rounded-2xl bg-sky-50 border border-sky-200 px-4 py-3 text-sm font-bold text-sky-800 flex items-center gap-2">
          <Sparkles className="w-4 h-4 shrink-0" />
          {initialPreset.note}
        </div>
      )}

      <div className="paper-card rounded-3xl p-5 space-y-4">
        {/* Controls header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-black text-lg text-stone-800 flex items-center gap-2">
              <Theater className="w-5 h-5 text-amber-600" />
              {scene.title}
            </h3>
            <p className="text-xs text-stone-500">场景：{scene.setting}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {unit.dialogues.length > 1 && (
              <div className="flex bg-stone-100 p-1 rounded-xl">
                {unit.dialogues.map((d, i) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => {
                      setSceneIdx(i);
                      setActiveLineIdx(0);
                      setSolvedLines({});
                    }}
                    className={`px-3 py-1 rounded-lg text-xs font-bold ${
                      i === sceneIdx ? 'bg-white text-stone-800 shadow-xs' : 'text-stone-500'
                    }`}
                  >
                    剧场 {i + 1}
                  </button>
                ))}
              </div>
            )}

            <div className="flex bg-amber-50 border border-amber-200 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setMode('watch')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  mode === 'watch' ? 'bg-amber-500 text-white' : 'text-amber-800'
                }`}
              >
                👀 观看点读
              </button>
              <button
                type="button"
                onClick={() => {
                  autoPlayAbortRef.current = true;
                  setIsAutoPlaying(false);
                  setMode('roleplay');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  mode === 'roleplay' ? 'bg-amber-500 text-white' : 'text-amber-800'
                }`}
              >
                🎭 我来配音
              </button>
            </div>

            <button
              type="button"
              onClick={handleAutoPlay}
              className={`touch-btn px-4 py-2 rounded-xl text-xs font-black inline-flex items-center gap-1.5 transition ${
                isAutoPlaying
                  ? 'bg-rose-500 text-white'
                  : 'bg-emerald-600 text-white hover:bg-emerald-700'
              }`}
            >
              {isAutoPlaying ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {isAutoPlaying ? '停止连播' : '自动连播'}
            </button>
          </div>
        </div>

        {/* Animated Vector Stage */}
        <div className="rounded-3xl bg-gradient-to-b from-sky-50 via-[#FFFDF7] to-amber-50/70 border border-stone-200 p-5">
          <div className="flex items-center justify-between gap-4">
            <VectorCharacterAvatar
              emoji={speakerA.avatarEmoji}
              name={speakerA.name}
              speaking={activeLine.speaker === 'A' && (isAutoPlaying || activeLineIdx >= 0)}
              accent={unit.accentHex}
              align="left"
            />
            <div className="flex-1 text-center px-2">
              <motion.div
                key={`${scene.id}-${activeLineIdx}`}
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                className="inline-block rounded-2xl bg-white border-2 border-amber-200 px-4 py-3 shadow-xs max-w-md"
              >
                <div className="text-[11px] font-bold text-amber-600 mb-1">
                  {activeLine.name} 正在说：
                </div>
                <div className="english-display font-black text-base md:text-lg text-stone-800">
                  {mode === 'roleplay' && activeLine.rolePlayChoices && !solvedLines[activeLineIdx]
                    ? '❓ 请在下方为角色选出正确配音！'
                    : activeLine.en}
                </div>
                {learner.settings.showChineseHint &&
                  !(mode === 'roleplay' && activeLine.rolePlayChoices && !solvedLines[activeLineIdx]) && (
                    <div className="text-xs text-stone-500 mt-1">{activeLine.zh}</div>
                  )}
              </motion.div>
            </div>
            <VectorCharacterAvatar
              emoji={speakerB.avatarEmoji}
              name={speakerB.name}
              speaking={activeLine.speaker === 'B'}
              accent="#0EA5E9"
              align="right"
            />
          </div>
        </div>

        {wrongChoiceMsg && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs font-bold text-rose-700">
            💡 {wrongChoiceMsg}
          </div>
        )}

        {/* Dialogue Script Bubbles */}
        <div className="space-y-3">
          {scene.lines.map((line, idx) => {
            const isLeft = line.speaker === 'A';
            const isCurrent = idx === activeLineIdx;
            const needsRoleChoice =
              mode === 'roleplay' && Boolean(line.rolePlayChoices) && !solvedLines[idx];
            const check = speechCheck[idx];

            return (
              <div
                key={idx}
                className={`flex flex-col ${isLeft ? 'items-start' : 'items-end'}`}
              >
                <div
                  className={`max-w-[92%] md:max-w-[82%] rounded-2xl p-3.5 border-2 transition ${
                    isCurrent
                      ? 'border-amber-400 bg-amber-50/70 shadow-xs'
                      : isLeft
                        ? 'border-stone-200 bg-white'
                        : 'border-sky-200 bg-sky-50/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3 mb-1">
                    <span className="text-xs font-black text-stone-600">
                      {line.avatarEmoji} {line.name}
                    </span>
                    {!needsRoleChoice && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => playSingleLine(idx)}
                          className="px-2.5 py-1 rounded-lg bg-white border border-stone-200 text-xs font-bold text-stone-700 hover:border-amber-400 inline-flex items-center gap-1"
                        >
                          {isCurrent && isAutoPlaying ? (
                            <SoundWaveSvg active className="w-3.5 h-3.5 text-amber-600" />
                          ) : (
                            <Volume2 className="w-3.5 h-3.5 text-amber-600" />
                          )}
                          点读
                        </button>
                        {isSpeechRecognitionSupported() && (
                          <button
                            type="button"
                            onClick={() => handleMicPractice(idx, line.en)}
                            className={`px-2.5 py-1 rounded-lg border text-xs font-bold inline-flex items-center gap-1 transition ${
                              listeningIdx === idx
                                ? 'bg-rose-500 text-white border-rose-500 animate-pulse'
                                : 'bg-white text-emerald-700 border-emerald-200 hover:bg-emerald-50'
                            }`}
                          >
                            <Mic className="w-3.5 h-3.5" />
                            {listeningIdx === idx ? '聆听中...' : '跟读'}
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {needsRoleChoice ? (
                    <div className="space-y-2 mt-2">
                      <div className="text-xs font-bold text-amber-700">
                        🎭 轮到你配音啦！选择最恰当的英文回应：
                      </div>
                      <div className="grid grid-cols-1 gap-2">
                        {line.rolePlayChoices!.map((choice) => (
                          <button
                            key={choice}
                            type="button"
                            onClick={() => handleRoleChoice(idx, choice, line.en)}
                            className="touch-btn text-left px-3.5 py-2.5 rounded-xl bg-white border border-amber-300 hover:bg-amber-50 english-display font-bold text-sm text-stone-800 transition"
                          >
                            💬 {choice}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="english-display font-black text-base text-stone-800">
                        {line.en}
                        {solvedLines[idx] && (
                          <CheckCircle2 className="inline w-4 h-4 text-emerald-500 ml-1.5" />
                        )}
                      </div>
                      {learner.settings.showChineseHint && (
                        <div className="text-xs text-stone-500 mt-1">{line.zh}</div>
                      )}
                      {check && (
                        <div className="mt-2 text-xs font-bold px-2.5 py-1 rounded-lg bg-white border border-stone-200">
                          {'error' in check ? (
                            <span className="text-amber-700">🎙️ {check.error}</span>
                          ) : (
                            <span className={check.matched ? 'text-emerald-700' : 'text-amber-700'}>
                              🎙️ 识别到：“{check.transcript}” · 匹配度 {check.score}%{' '}
                              {check.matched ? '太棒啦！' : '再试一次会更清晰！'}
                            </span>
                          )}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
