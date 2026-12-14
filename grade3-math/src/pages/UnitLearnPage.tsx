import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FlaskConical,
  Lightbulb,
  Target,
  Volume2,
} from 'lucide-react';
import type { LabPreset } from '../types/curriculum';
import { getUnitById } from '../units/catalog';
import { useLearning } from '../context/LearningContext';

import { ClockTimeLab } from '../units/u1-1-time/ClockTimeLab';
import { MentalMathEstimateLab } from '../units/u1-2-add-sub-1/MentalMathEstimateLab';
import { MeasurementLab } from '../units/u1-3-measurement/MeasurementLab';
import { PlaceValueVerticalLab } from '../units/u1-4-add-sub/PlaceValueVerticalLab';
import { MultiplesBarLab } from '../units/u1-5-multiples/MultiplesBarLab';
import { MultByOneLab } from '../units/u1-6-multi-by-one/MultByOneLab';
import { PerimeterGridLab } from '../units/u1-7-perimeter/PerimeterGridLab';
import { FractionStudioLab } from '../units/u1-8-fractions/FractionStudioLab';

import { CompassMapLab } from '../units/u2-1-directions/CompassMapLab';
import { DivisionVerticalLab } from '../units/u2-2-division/DivisionVerticalLab';
import { CompoundTableLab } from '../units/u2-3-tables/CompoundTableLab';
import { AreaModelMultLab } from '../units/u2-4-two-digit-mult/AreaModelMultLab';
import { AreaTileLab } from '../units/u2-5-area/AreaTileLab';
import { CalendarTime24Lab } from '../units/u2-6-calendar/CalendarTime24Lab';
import { DecimalRulerLab } from '../units/u2-7-decimals/DecimalRulerLab';
import { CombinatoricsLab } from '../units/u2-8-combinatorics/CombinatoricsLab';

import { PracticeArena } from '../components/practice/PracticeArena';
import { speakChinese } from '../services/speech';
import { MotionStepCard } from '../components/motion/CelebrationBurst';

interface UnitLearnPageProps {
  unitId: string;
  initialStep?: number;
  initialPreset?: LabPreset | null;
  onBackHome: () => void;
  onOpenLabWithPreset: (preset: LabPreset) => void;
}

const CPA_STEPS = [
  { index: 0, title: '1. 情境引入', short: '生活故事', icon: BookOpen },
  { index: 1, title: '2. 教具实验室', short: '动手探索', icon: FlaskConical },
  { index: 2, title: '3. 算理与避坑', short: '方法总结', icon: Lightbulb },
  { index: 3, title: '4. 100题巩固', short: '闯关诊断', icon: Target },
];

export const UnitLearnPage: React.FC<UnitLearnPageProps> = ({
  unitId,
  initialStep = 0,
  initialPreset = null,
  onBackHome,
  onOpenLabWithPreset,
}) => {
  const unit = getUnitById(unitId);
  const { learner, markGuidedTaskCompleted, markStepVisited } = useLearning();

  const [selectedKpIdx, setSelectedKpIdx] = useState(0);
  const [step, setStep] = useState(initialStep);
  const [activePreset, setActivePreset] = useState<LabPreset | null>(initialPreset);

  useEffect(() => {
    setSelectedKpIdx(0);
    setStep(initialStep);
  }, [initialStep, unitId]);

  useEffect(() => {
    if (initialPreset && initialPreset.unitId === unitId) {
      setActivePreset(initialPreset);
      setStep(1);
    }
  }, [initialPreset, unitId]);

  if (!unit || unit.knowledgePoints.length === 0) {
    return (
      <div className="paper-card rounded-3xl p-8 text-center space-y-4">
        <p className="text-stone-600 font-bold">该单元尚未加载。</p>
        <button
          type="button"
          onClick={onBackHome}
          className="touch-btn px-5 py-2.5 rounded-xl bg-amber-500 text-white font-bold"
        >
          返回课程地图
        </button>
      </div>
    );
  }

  const kp = unit.knowledgePoints[selectedKpIdx] ?? unit.knowledgePoints[0];
  const kpProgress = learner.progressByKp[kp.id];

  useEffect(() => {
    markStepVisited(kp.id, step);
  }, [kp.id, step, markStepVisited]);

  const handleOpenLabLocally = (preset: LabPreset) => {
    if (preset.unitId === unitId) {
      setActivePreset({ ...preset });
      setStep(1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      onOpenLabWithPreset(preset);
    }
  };

  const renderLab = () => {
    const commonProps = {
      guidedTasks: kp.guidedTasks,
      completedTaskIds: kpProgress?.completedGuidedTaskIds ?? [],
      onCompleteTask: (tid: string) => markGuidedTaskCompleted(kp.id, tid),
      externalPreset: activePreset,
    };
    switch (unitId) {
      case 'u1-1-time':
        return <ClockTimeLab {...commonProps} />;
      case 'u1-2-add-sub-1':
        return <MentalMathEstimateLab {...commonProps} />;
      case 'u1-3-measurement':
        return <MeasurementLab {...commonProps} />;
      case 'u1-4-add-sub':
        return <PlaceValueVerticalLab {...commonProps} />;
      case 'u1-5-multiples':
        return <MultiplesBarLab {...commonProps} />;
      case 'u1-6-multi-by-one':
        return <MultByOneLab {...commonProps} />;
      case 'u1-7-perimeter':
        return <PerimeterGridLab {...commonProps} />;
      case 'u1-8-fractions':
        return <FractionStudioLab {...commonProps} />;
      case 'u2-1-directions':
        return <CompassMapLab {...commonProps} />;
      case 'u2-2-division':
        return <DivisionVerticalLab {...commonProps} />;
      case 'u2-3-tables':
        return <CompoundTableLab {...commonProps} />;
      case 'u2-4-two-digit-mult':
        return <AreaModelMultLab {...commonProps} />;
      case 'u2-5-area':
        return <AreaTileLab {...commonProps} />;
      case 'u2-6-calendar':
        return <CalendarTime24Lab {...commonProps} />;
      case 'u2-7-decimals':
        return <DecimalRulerLab {...commonProps} />;
      case 'u2-8-combinatorics':
        return <CombinatoricsLab {...commonProps} />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-5">
      {/* Breadcrumb + Unit Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackHome}
          className="touch-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-stone-200 hover:border-amber-400 text-sm font-bold text-stone-700"
        >
          <ArrowLeft className="w-4 h-4" />
          返回课程地图
        </button>
        <div className="flex items-center gap-2">
          <span className="text-2xl">{unit.icon}</span>
          <h1 className="text-lg md:text-xl font-black text-stone-800">{unit.title}</h1>
        </div>
      </div>

      {/* Knowledge Point Tabs */}
      <div
        className={`paper-card rounded-2xl p-2 grid grid-cols-1 gap-2 ${
          unit.knowledgePoints.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3'
        }`}
      >
        {unit.knowledgePoints.map((item, idx) => {
          const prog = learner.progressByKp[item.id];
          const isCurrent = idx === selectedKpIdx;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setSelectedKpIdx(idx);
                setActivePreset(null);
              }}
              className={`touch-btn p-3 rounded-xl text-left border-2 transition flex items-start justify-between gap-2 ${
                isCurrent
                  ? 'bg-amber-50 border-amber-400 shadow-xs'
                  : 'bg-white border-transparent hover:bg-stone-50'
              }`}
            >
              <div>
                <div className="text-[11px] font-extrabold text-amber-700">
                  知识点 {item.order}
                </div>
                <div className="font-black text-sm text-stone-800 mt-0.5">{item.title}</div>
              </div>
              <div className="text-xs font-bold shrink-0 text-amber-600">
                {'⭐'.repeat(prog?.stars ?? 0) || '☆☆☆'}
              </div>
            </button>
          );
        })}
      </div>

      {/* CPA 4-Step Progress Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {CPA_STEPS.map((s) => {
          const Icon = s.icon;
          const active = step === s.index;
          const visited = kpProgress?.visitedSteps.includes(s.index);
          return (
            <button
              key={s.index}
              type="button"
              onClick={() => setStep(s.index)}
              className={`touch-btn px-4 py-3 rounded-2xl border-2 font-bold text-sm flex items-center justify-center gap-2 transition ${
                active
                  ? 'bg-stone-900 text-white border-stone-900 shadow-md'
                  : visited
                    ? 'bg-white text-stone-800 border-emerald-200 hover:border-amber-400'
                    : 'bg-white/80 text-stone-600 border-stone-200 hover:border-amber-300'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{s.title}</span>
              {visited && !active && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
            </button>
          );
        })}
      </div>

      {/* === STEP 0: STORY INTRO === */}
      {step === 0 && (
        <MotionStepCard stepKey={`${kp.id}-s0`} className="paper-card rounded-3xl p-6 md:p-8 space-y-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-extrabold">
                第 1 步 · 生活情境引入
              </span>
              <h2 className="text-2xl font-black text-stone-800 mt-2">{kp.storyTitle}</h2>
              <p className="text-sm text-stone-500 mt-1">{kp.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={() => speakChinese(`${kp.storyTitle}。${kp.storyText}。${kp.storyQuestion}`)}
              className="touch-btn px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-xs font-bold inline-flex items-center gap-1.5 shrink-0"
            >
              <Volume2 className="w-4 h-4" /> 朗读故事
            </button>
          </div>

          <div className="rounded-2xl bg-[#FFFDF7] border-2 border-[#EAE2D3] p-5 md:p-6 space-y-4">
            <p className="text-base md:text-lg text-stone-800 leading-relaxed font-medium">
              {kp.storyText}
            </p>
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-amber-950 font-extrabold text-sm md:text-base">
              🤔 动脑筋想一想：{kp.storyQuestion}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="touch-btn px-7 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-black text-base shadow-md inline-flex items-center gap-2"
            >
              进入教具实验室亲手试试！
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </MotionStepCard>
      )}

      {/* === STEP 1: INTERACTIVE MANIPULATIVE LAB === */}
      {step === 1 && (
        <MotionStepCard stepKey={`${kp.id}-s1`} className="space-y-4">
          {renderLab()}

          <div className="flex flex-wrap justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => setStep(0)}
              className="touch-btn px-5 py-2.5 rounded-xl bg-white border border-stone-200 text-stone-700 font-bold text-sm"
            >
              ← 回到情境故事
            </button>
            <button
              type="button"
              onClick={() => setStep(2)}
              className="touch-btn px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm inline-flex items-center gap-1.5 shadow-sm"
            >
              看懂了！去总结算理与避坑指南
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </MotionStepCard>
      )}

      {/* === STEP 2: KEY TAKEAWAYS & PITFALLS === */}
      {step === 2 && (
        <MotionStepCard stepKey={`${kp.id}-s2`} className="space-y-5">
          <div className="paper-card rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-black text-stone-800 flex items-center gap-2">
                <Lightbulb className="w-6 h-6 text-amber-500" />
                核心算理要点卡
              </h2>
              <button
                type="button"
                onClick={() => speakChinese(kp.keyTakeaways.join('。'))}
                className="touch-btn px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold inline-flex items-center gap-1"
              >
                <Volume2 className="w-4 h-4" /> 朗读要点
              </button>
            </div>
            <div className="space-y-3">
              {kp.keyTakeaways.map((point, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80"
                >
                  <span className="w-7 h-7 rounded-full bg-amber-500 text-white font-black text-sm flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <p className="text-stone-800 font-bold text-sm md:text-base leading-relaxed">
                    {point}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="paper-card rounded-3xl p-6 space-y-4 border-rose-200/80">
            <h3 className="text-lg font-black text-rose-800 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-rose-500" />
              小迷糊常见错题 · 提前避坑！
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {kp.pitfalls.map((pf, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-rose-200 bg-rose-50/40 p-4 space-y-2.5"
                >
                  <div className="font-black text-rose-900 text-sm">{pf.title}</div>
                  <div className="rounded-xl bg-white p-3 border border-rose-200 text-xs text-rose-700 font-bold">
                    ✗ 错例：{pf.wrongDemo}
                  </div>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    <strong>为什么错：</strong>
                    {pf.whyWrong}
                  </p>
                  <div className="rounded-xl bg-emerald-50 p-3 border border-emerald-200 text-xs text-emerald-900 font-bold">
                    ✓ 正解：{pf.correctDemo}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap justify-between gap-3">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="touch-btn px-5 py-2.5 rounded-xl bg-white border border-stone-200 text-stone-700 font-bold text-sm"
            >
              ← 返回教具实验室
            </button>
            <button
              type="button"
              onClick={() => setStep(3)}
              className="touch-btn px-7 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-black text-base shadow-md inline-flex items-center gap-2"
            >
              开始 100 题库分层巩固闯关
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </MotionStepCard>
      )}

      {/* === STEP 3: 100-QUESTION PRACTICE ARENA === */}
      {step === 3 && (
        <MotionStepCard stepKey={`${kp.id}-s3`}>
          <PracticeArena
            key={kp.id}
            unitId={unit.id}
            kpId={kp.id}
            kpTitle={kp.title}
            onOpenLabWithPreset={handleOpenLabLocally}
          />
        </MotionStepCard>
      )}
    </div>
  );
};
