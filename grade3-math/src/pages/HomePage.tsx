import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Edit3,
  Target,
} from 'lucide-react';
import type { TermId } from '../types/curriculum';
import { GRADE3_UNITS } from '../units/catalog';
import { useLearning } from '../context/LearningContext';

interface HomePageProps {
  onOpenUnit: (unitId: string, initialStep?: number) => void;
  onGoMistakes: () => void;
  onGoAnalytics: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  onOpenUnit,
  onGoMistakes,
  onGoAnalytics,
}) => {
  const { learner, renameLearner } = useLearning();
  const [term, setTerm] = useState<TermId>('grade3-up');
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(learner.name);

  const termUnits = GRADE3_UNITS.filter((u) => u.term === term);
  const totalKps = GRADE3_UNITS.reduce((s, u) => s + u.knowledgePoints.length, 0);
  const totalQuestionPool = GRADE3_UNITS.reduce(
    (s, u) => s + u.knowledgePoints.reduce((ks, kp) => ks + kp.questionCount, 0),
    0
  );

  const allMistakes = Object.values(learner.mistakes);
  const activeMistakes = allMistakes.filter((m) => !m.mastered).length;
  const masteredMistakes = allMistakes.filter((m) => m.mastered).length;
  const totalSolved = Object.values(learner.progressByKp).reduce(
    (acc, p) => acc + p.correctQuestionIds.length,
    0
  );
  const totalStars = Object.values(learner.progressByKp).reduce((acc, p) => acc + p.stars, 0);

  return (
    <div className="space-y-7">
      {/* Hero Banner */}
      <section className="paper-card rounded-3xl p-6 md:p-7 bg-gradient-to-br from-amber-50/90 via-white to-orange-50/60 border-amber-200/80">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-amber-500 text-white text-xs font-extrabold">
                全学年 16 单元已全部上线
              </span>
              <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold">
                {totalKps} 个知识点 · {totalQuestionPool} 道题库 · 16 套专属教具
              </span>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {editingName ? (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={nameDraft}
                    onChange={(e) => setNameDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        renameLearner(nameDraft);
                        setEditingName(false);
                      }
                    }}
                    className="px-3 py-1 rounded-xl border-2 border-amber-400 bg-white text-lg font-black w-40"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => {
                      renameLearner(nameDraft);
                      setEditingName(false);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-amber-500 text-white text-xs font-bold"
                  >
                    保存
                  </button>
                </div>
              ) : (
                <h1 className="text-2xl md:text-3xl font-black text-stone-800 flex items-center gap-2">
                  欢迎回来，{learner.name}！
                  <button
                    type="button"
                    onClick={() => {
                      setNameDraft(learner.name);
                      setEditingName(true);
                    }}
                    title="修改名字"
                    className="p-1 rounded-lg hover:bg-amber-100 text-stone-400 hover:text-amber-700"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                </h1>
              )}
            </div>

            <p className="text-sm md:text-base text-stone-600 max-w-2xl leading-relaxed">
              先用交互教具<strong>亲手摆一摆、切一切、拨一拨</strong>彻底看懂算理，再用 100 题/知识点分层题库巩固练习。每道错题都会自动诊断错因，并一键带入教具动态演示！
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-3 gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onGoAnalytics}
              className="rounded-2xl bg-white border border-amber-200 px-4 py-3 text-center hover:border-amber-400 transition"
            >
              <div className="text-xs font-bold text-stone-500">已攻克题数</div>
              <div className="text-2xl font-black text-amber-600">{totalSolved}</div>
              <div className="text-[11px] font-bold text-amber-700">⭐ {totalStars} 星</div>
            </button>

            <button
              type="button"
              onClick={onGoMistakes}
              className="rounded-2xl bg-white border border-rose-200 px-4 py-3 text-center hover:border-rose-400 transition"
            >
              <div className="text-xs font-bold text-stone-500">待消灭错题</div>
              <div className="text-2xl font-black text-rose-600">{activeMistakes}</div>
              <div className="text-[11px] font-bold text-rose-700">点击去复习</div>
            </button>

            <button
              type="button"
              onClick={onGoAnalytics}
              className="rounded-2xl bg-white border border-emerald-200 px-4 py-3 text-center hover:border-emerald-400 transition"
            >
              <div className="text-xs font-bold text-stone-500">已消灭错题</div>
              <div className="text-2xl font-black text-emerald-600">{masteredMistakes}</div>
              <div className="text-[11px] font-bold text-emerald-700">学情报告 →</div>
            </button>
          </div>
        </div>

        {activeMistakes > 0 && (
          <div className="mt-4 pt-4 border-t border-amber-200/70 flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm font-bold text-rose-800 flex items-center gap-2">
              <ClipboardCheck className="w-4 h-4 text-rose-600" />
              你有 {activeMistakes} 道错题等待攻克，连续答对 2 次即可彻底消灭它们！
            </div>
            <button
              type="button"
              onClick={onGoMistakes}
              className="touch-btn px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs inline-flex items-center gap-1 shadow-xs"
            >
              立即去消灭错题 <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </section>

      {/* Full Grade 3 Interactive Curriculum Grid */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg md:text-xl font-black text-stone-800 flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" />
              人教版小学三年级全学年互动课程（16 单元）
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              点击任意单元进入 CPA 四步互动学习（情境故事 → 专属教具实验室 → 算理避坑 → 100 题巩固）
            </p>
          </div>

          <div className="inline-flex rounded-xl bg-white border border-stone-200 p-1">
            <button
              type="button"
              onClick={() => setTerm('grade3-up')}
              className={`touch-btn px-4 py-2 rounded-lg text-sm font-bold transition-colors ${
                term === 'grade3-up' ? 'bg-amber-500 text-white shadow-xs' : 'text-stone-600 hover:bg-amber-50'
              }`}
            >
              三年级上册（8 单元）
            </button>
            <button
              type="button"
              onClick={() => setTerm('grade3-down')}
              className={`touch-btn px-4 py-2 rounded-lg text-sm font-bold transition-colors ${
                term === 'grade3-down' ? 'bg-sky-600 text-white shadow-xs' : 'text-stone-600 hover:bg-sky-50'
              }`}
            >
              三年级下册（8 单元）
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {termUnits.map((unit) => {
            const unitStars = unit.knowledgePoints.reduce(
              (acc, kp) => acc + (learner.progressByKp[kp.id]?.stars ?? 0),
              0
            );
            const maxStars = unit.knowledgePoints.length * 3;
            const unitSolved = unit.knowledgePoints.reduce(
              (acc, kp) => acc + (learner.progressByKp[kp.id]?.correctQuestionIds.length ?? 0),
              0
            );
            const unitTotalQ = unit.knowledgePoints.reduce((acc, kp) => acc + kp.questionCount, 0);

            return (
              <div
                key={unit.id}
                className="paper-card rounded-3xl overflow-hidden flex flex-col justify-between hover:shadow-lg transition border-2 border-[#EAE2D3] hover:border-amber-300"
              >
                <div>
                  <div className={`bg-gradient-to-r ${unit.color} p-4 text-white`}>
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 rounded-lg bg-white/25 text-xs font-extrabold">
                        {unit.term === 'grade3-up' ? '三年级上册' : '三年级下册'} · 第 {unit.order} 单元
                        {['u1-4-add-sub', 'u1-7-perimeter', 'u2-1-directions', 'u2-5-area'].includes(
                          unit.id
                        ) && ' · 🧊 3D 沙盘'}
                      </span>
                      <span className="text-xs font-black bg-white/20 px-2.5 py-0.5 rounded-lg">
                        ⭐ {unitStars} / {maxStars}
                      </span>
                    </div>
                    <div className="mt-2.5 flex items-center gap-3">
                      <span className="text-3xl">{unit.icon}</span>
                      <div>
                        <h3 className="text-lg font-black leading-snug">{unit.title}</h3>
                        <p className="text-xs text-white/90 mt-0.5">{unit.description}</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 space-y-2.5">
                    <div className="flex flex-wrap gap-1.5">
                      {unit.knowledgePoints.map((kp) => {
                        const kpProg = learner.progressByKp[kp.id];
                        return (
                          <span
                            key={kp.id}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200/80 text-xs font-bold text-amber-950"
                          >
                            {kpProg && kpProg.stars >= 2 && (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            )}
                            {kp.title}
                          </span>
                        );
                      })}
                    </div>

                    <div className="flex items-center justify-between text-xs font-bold text-stone-500">
                      <span>题库进度：{unitSolved} / {unitTotalQ} 题</span>
                      <span className="text-emerald-700">{unit.knowledgePoints.length} 个知识点</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-stone-100 overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full transition-all"
                        style={{ width: `${Math.min(100, (unitSolved / Math.max(1, unitTotalQ)) * 100)}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="px-4 pb-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenUnit(unit.id, 0)}
                    className="touch-btn flex-1 px-4 py-2.5 rounded-2xl bg-stone-900 hover:bg-stone-800 text-white font-black text-sm inline-flex items-center justify-center gap-1.5 shadow-xs"
                  >
                    进入互动教具学习 <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenUnit(unit.id, 3)}
                    className="touch-btn px-4 py-2.5 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-900 font-extrabold text-sm inline-flex items-center gap-1"
                  >
                    <Target className="w-4 h-4" /> 直接抽题
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
