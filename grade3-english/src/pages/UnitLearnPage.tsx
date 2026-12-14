import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FlaskConical,
  RefreshCw,
  Star,
  Target,
  Trophy,
  Volume2,
} from 'lucide-react';
import type { LabPreset } from '../types/curriculum';
import { getUnitById } from '../units/catalog';
import { pickPracticeQuestions } from '../engine/questionEngine';
import { useLearning } from '../context/LearningContext';
import { speakEnglish } from '../services/speech';
import { UnitVectorScene } from '../components/vector/UnitVectorScene';
import { PhonicsWordLab } from '../components/labs/PhonicsWordLab';
import { DialogueStageLab } from '../components/labs/DialogueStageLab';
import { SentenceSpellLab } from '../components/labs/SentenceSpellLab';
import { PracticeArena } from '../components/practice/PracticeArena';

interface UnitLearnPageProps {
  unitId: string;
  initialStep?: number;
  initialPreset?: LabPreset | null;
  onBackHome: () => void;
  onOpenLabWithPreset: (preset: LabPreset) => void;
}

const STEPS = [
  { id: 0, label: '绘本导学', icon: BookOpen },
  { id: 1, label: '矢量实验室', icon: FlaskConical },
  { id: 2, label: '闯关实战', icon: Target },
  { id: 3, label: '收获复盘', icon: Trophy },
];

export const UnitLearnPage: React.FC<UnitLearnPageProps> = ({
  unitId,
  initialStep = 0,
  initialPreset = null,
  onBackHome,
  onOpenLabWithPreset,
}) => {
  const unit = getUnitById(unitId);
  const { learner, markStepVisited, recordPracticeSession } = useLearning();

  const initialKpIdx = useMemo(() => {
    if (!unit || !initialPreset?.kpId) return 0;
    const idx = unit.knowledgePoints.findIndex((k) => k.id === initialPreset.kpId);
    return idx >= 0 ? idx : 0;
  }, [unit, initialPreset]);

  const [kpIdx, setKpIdx] = useState(initialKpIdx);
  const [step, setStep] = useState(initialStep);
  const [practiceRound, setPracticeRound] = useState(1);
  const [lastResult, setLastResult] = useState<{
    total: number;
    correct: number;
    accuracy: number;
    durationSec: number;
  } | null>(null);

  useEffect(() => {
    setKpIdx(initialKpIdx);
    setStep(initialStep);
    setLastResult(null);
  }, [unitId, initialStep, initialKpIdx]);

  if (!unit) {
    return (
      <div className="paper-card rounded-3xl p-8 text-center">
        <div className="font-bold text-stone-600">未找到该单元，请返回课程地图。</div>
        <button
          type="button"
          onClick={onBackHome}
          className="mt-4 px-5 py-2 rounded-xl bg-sky-600 text-white font-bold"
        >
          返回首页
        </button>
      </div>
    );
  }

  const kp = unit.knowledgePoints[kpIdx] ?? unit.knowledgePoints[0];
  const kpProgress = learner.progressByKp[kp.id];
  const completedTaskIds = kpProgress?.completedGuidedTaskIds ?? [];

  useEffect(() => {
    markStepVisited(kp.id, step);
  }, [kp.id, step, markStepVisited]);

  const practiceQuestions = useMemo(
    () =>
      pickPracticeQuestions(
        kp.id,
        6,
        kpProgress?.answeredQuestionIds ?? [],
        `${kp.id}-round-${practiceRound}`
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [kp.id, practiceRound]
  );

  const speak = (text: string) => {
    speakEnglish(text, {
      accent: learner.settings.accent,
      slow: learner.settings.slowSpeech,
    });
  };

  return (
    <div className="space-y-5">
      {/* Top Unit Header */}
      <div className="paper-card rounded-3xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackHome}
              className="touch-btn px-3 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs inline-flex items-center gap-1"
            >
              <ArrowLeft className="w-4 h-4" />
              返回地图
            </button>
            <div
              className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${unit.color} text-white flex items-center justify-center text-2xl shadow-xs`}
            >
              {unit.icon}
            </div>
            <div>
              <div className="text-xs font-bold text-stone-400">
                {unit.unitNumberLabel} · {unit.phonicsBadge}
              </div>
              <h1 className="english-display font-black text-xl text-stone-800">
                {unit.titleEn} <span className="text-base text-stone-500 font-bold">({unit.titleZh})</span>
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={() => speak(unit.titleEn)}
            className="touch-btn px-3.5 py-2 rounded-xl bg-sky-50 border border-sky-200 text-sky-800 text-xs font-black inline-flex items-center gap-1.5"
          >
            <Volume2 className="w-4 h-4" />
            朗读单元主题
          </button>
        </div>

        {/* 3 KP Tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {unit.knowledgePoints.map((item, idx) => {
            const p = learner.progressByKp[item.id];
            const stars = p?.stars ?? 0;
            const active = idx === kpIdx;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setKpIdx(idx);
                  setStep(0);
                  setLastResult(null);
                }}
                className={`touch-btn rounded-2xl p-3 text-left border-2 transition ${
                  active
                    ? 'border-sky-500 bg-sky-50/70'
                    : 'border-stone-200 bg-white hover:border-sky-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-black text-sky-700">模块 {idx + 1}</span>
                  <span className="text-xs text-amber-500 font-bold">
                    {'★'.repeat(stars)}
                    {'☆'.repeat(3 - stars)}
                  </span>
                </div>
                <div className="font-black text-sm text-stone-800 mt-0.5 truncate">{item.title}</div>
              </button>
            );
          })}
        </div>

        {/* 4-Step Stepper */}
        <div className="grid grid-cols-4 gap-2 pt-1">
          {STEPS.map((st) => {
            const Icon = st.icon;
            const active = step === st.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => setStep(st.id)}
                className={`touch-btn px-2 py-2.5 rounded-2xl text-xs md:text-sm font-black inline-flex items-center justify-center gap-1.5 transition ${
                  active
                    ? 'bg-stone-900 text-white shadow-sm'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{st.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 0: Story + Interactive Vector Scene + Vocab Cards */}
      {step === 0 && (
        <div className="space-y-5 animate-pop">
          <UnitVectorScene unit={unit} onSpeak={speak} />

          <div className="paper-card rounded-3xl p-5 md:p-6 space-y-4">
            <div>
              <div className="text-xs font-black text-sky-600">{kp.storyTitle}</div>
              <h2 className="text-xl font-black text-stone-800 mt-0.5">{kp.title}</h2>
              <p className="text-sm text-stone-600 mt-2 leading-relaxed">{kp.storyText}</p>
            </div>

            <div className="rounded-2xl bg-amber-50/70 border border-amber-200 p-4 space-y-2">
              <div className="text-xs font-black text-amber-800">🌟 本节必会 3 个要点</div>
              {kp.coreTakeaways.map((tip, i) => (
                <div key={i} className="text-sm font-semibold text-stone-700 flex items-start gap-2">
                  <span className="text-amber-600 font-black">{i + 1}.</span>
                  <span>{tip}</span>
                </div>
              ))}
            </div>

            {/* Tap-to-speak Vocabulary Mini Grid */}
            <div className="space-y-2">
              <div className="text-xs font-black text-stone-500">
                🔊 本单元核心词卡（点任意卡片立即听纯正读音）
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                {unit.vocab.map((v) => (
                  <button
                    key={v.word}
                    type="button"
                    onClick={() => speak(v.word)}
                    className="touch-btn rounded-2xl bg-white border border-stone-200 hover:border-sky-400 p-3 text-left transition active:scale-95"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-2xl">{v.emoji}</span>
                      <Volume2 className="w-3.5 h-3.5 text-sky-500" />
                    </div>
                    <div className="english-display font-black text-base text-stone-800 mt-1">
                      {v.word}
                    </div>
                    <div className="text-[11px] font-bold text-rose-500">{v.ipa}</div>
                    <div className="text-xs text-stone-500 font-semibold">{v.zh}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="touch-btn px-6 py-3 rounded-2xl bg-sky-600 text-white font-black text-sm inline-flex items-center gap-2 hover:bg-sky-700"
              >
                进入互动矢量实验室
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Step 1: Interactive Vector Lab + Guided Tasks */}
      {step === 1 && (
        <div className="space-y-4 animate-pop">
          {/* Guided Tasks Checklist */}
          <div className="paper-card rounded-3xl p-4 bg-gradient-to-r from-amber-50/80 to-white">
            <div className="text-xs font-black text-amber-800 mb-2">
              🎯 实验室探索小任务（动手点一点自动打卡）
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {kp.guidedTasks.map((task) => {
                const done = completedTaskIds.includes(task.id);
                return (
                  <div
                    key={task.id}
                    className={`rounded-2xl p-3 border flex items-start gap-2.5 ${
                      done
                        ? 'bg-emerald-50 border-emerald-200'
                        : 'bg-white border-stone-200'
                    }`}
                  >
                    <CheckCircle2
                      className={`w-5 h-5 shrink-0 mt-0.5 ${
                        done ? 'text-emerald-600' : 'text-stone-300'
                      }`}
                    />
                    <div>
                      <div className="text-xs font-black text-stone-800">{task.title}</div>
                      <div className="text-[11px] text-stone-500 mt-0.5">{task.goal}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {kp.labKind === 'phonics-words' && (
            <PhonicsWordLab unit={unit} kpId={kp.id} initialPreset={initialPreset} />
          )}
          {kp.labKind === 'dialogue-stage' && (
            <DialogueStageLab unit={unit} kpId={kp.id} initialPreset={initialPreset} />
          )}
          {kp.labKind === 'sentence-spell' && (
            <SentenceSpellLab unit={unit} kpId={kp.id} initialPreset={initialPreset} />
          )}

          <div className="flex justify-between items-center pt-2">
            <button
              type="button"
              onClick={() => setStep(0)}
              className="touch-btn px-4 py-2.5 rounded-2xl bg-white border border-stone-200 text-stone-600 font-bold text-sm"
            >
              ← 回到绘本导学
            </button>
            <button
              type="button"
              onClick={() => setStep(2)}
              className="touch-btn px-6 py-3 rounded-2xl bg-emerald-600 text-white font-black text-sm inline-flex items-center gap-2 hover:bg-emerald-700"
            >
              去闯关实战（6 题）
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Practice Arena */}
      {step === 2 && (
        <div className="animate-pop">
          <PracticeArena
            key={`${kp.id}-r${practiceRound}`}
            questions={practiceQuestions}
            onOpenLabWithPreset={onOpenLabWithPreset}
            onComplete={(summary) => {
              recordPracticeSession({
                unitId: unit.id,
                kpId: kp.id,
                domain: kp.domain,
                mode: 'standard',
                ...summary,
              });
              setLastResult(summary);
              setStep(3);
            }}
          />
        </div>
      )}

      {/* Step 3: Summary & Review */}
      {step === 3 && (
        <div className="paper-card rounded-3xl p-6 md:p-8 text-center space-y-5 animate-pop">
          <div className="text-5xl">
            {(lastResult?.accuracy ?? kpProgress?.bestAccuracy ?? 0) >= 85 ? '🏆' : '🌟'}
          </div>
          <div>
            <h2 className="text-2xl font-black text-stone-800">
              {lastResult ? `本轮闯关完成！正确率 ${lastResult.accuracy}%` : `${kp.title} · 学习小结`}
            </h2>
            {lastResult && (
              <p className="text-sm text-stone-500 mt-1">
                答对 {lastResult.correct} / {lastResult.total} 题 · 用时 {lastResult.durationSec} 秒
              </p>
            )}
          </div>

          <div className="flex items-center justify-center gap-2">
            {[1, 2, 3].map((s) => (
              <Star
                key={s}
                className={`w-10 h-10 ${
                  s <= (kpProgress?.stars ?? 0)
                    ? 'text-amber-400 fill-amber-400'
                    : 'text-stone-200'
                }`}
              />
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setPracticeRound((r) => r + 1);
                setStep(2);
              }}
              className="touch-btn px-5 py-2.5 rounded-2xl bg-sky-600 text-white font-black text-sm inline-flex items-center gap-1.5 hover:bg-sky-700"
            >
              <RefreshCw className="w-4 h-4" />
              再来一轮新题
            </button>

            {kpIdx + 1 < unit.knowledgePoints.length ? (
              <button
                type="button"
                onClick={() => {
                  setKpIdx((i) => i + 1);
                  setStep(0);
                  setLastResult(null);
                }}
                className="touch-btn px-5 py-2.5 rounded-2xl bg-emerald-600 text-white font-black text-sm inline-flex items-center gap-1.5 hover:bg-emerald-700"
              >
                进入下一模块
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onBackHome}
                className="touch-btn px-5 py-2.5 rounded-2xl bg-stone-900 text-white font-black text-sm"
              >
                返回课程地图
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
