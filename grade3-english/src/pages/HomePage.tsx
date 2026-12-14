import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, BarChart3, ClipboardCheck, Sparkles, Star } from 'lucide-react';
import type { TermId } from '../types/curriculum';
import { GRADE3_ENGLISH_UNITS, getAllKnowledgePoints } from '../units/catalog';
import { getAllQuestions } from '../engine/questionEngine';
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
  const { learner } = useLearning();
  const [term, setTerm] = useState<TermId>('grade3-up');

  const allKps = getAllKnowledgePoints();
  const totalQuestions = getAllQuestions().length;
  const totalStars = allKps.reduce(
    (sum, kp) => sum + (learner.progressByKp[kp.id]?.stars ?? 0),
    0
  );
  const maxStars = allKps.length * 3;
  const activeMistakes = Object.values(learner.mistakes).filter((m) => !m.mastered).length;
  const units = GRADE3_ENGLISH_UNITS.filter((u) => u.term === term);

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="paper-card rounded-3xl p-6 md:p-7 bg-gradient-to-br from-sky-50 via-white to-amber-50/70 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-100 text-sky-800 text-xs font-black">
              <Sparkles className="w-3.5 h-3.5" />
              人教版 PEP 2024 新课标 · 全学年 12 单元矢量英语实验室
            </div>
            <h1 className="text-2xl md:text-3xl font-black text-stone-800 leading-tight">
              你好，{learner.name}！今天想闯关哪个英语主题？
            </h1>
            <p className="text-sm text-stone-600">
              全学年 <strong>12 单元 / 36 个知识点 / {totalQuestions} 道多模态题库</strong>：
              自然拼读拆音与 Magic-e 矢量变音魔法、矢量角色情景对话剧场、磁吸造句与四线三格拼写台，零依赖纯离线英美双口音点读！
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 shrink-0">
            <div className="rounded-2xl bg-white border border-amber-200 px-4 py-3 text-center">
              <div className="text-xs font-bold text-stone-500">已获星星</div>
              <div className="text-xl font-black text-amber-500 mt-0.5">
                ⭐ {totalStars}
                <span className="text-xs text-stone-400">/{maxStars}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={onGoMistakes}
              className="rounded-2xl bg-white border border-rose-200 px-4 py-3 text-center hover:bg-rose-50 transition"
            >
              <div className="text-xs font-bold text-stone-500">待消灭错题</div>
              <div className="text-xl font-black text-rose-600 mt-0.5">{activeMistakes}</div>
            </button>
            <button
              type="button"
              onClick={onGoAnalytics}
              className="rounded-2xl bg-white border border-violet-200 px-4 py-3 text-center hover:bg-violet-50 transition"
            >
              <div className="text-xs font-bold text-stone-500">实战轮次</div>
              <div className="text-xl font-black text-violet-600 mt-0.5">
                {learner.sessions.length}
              </div>
            </button>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap items-center gap-2.5 mt-5 pt-4 border-t border-stone-200/70">
          <button
            type="button"
            onClick={() => onOpenUnit('e1-1-friends', 1)}
            className="touch-btn px-4 py-2 rounded-xl bg-sky-600 text-white text-xs font-black inline-flex items-center gap-1.5 hover:bg-sky-700"
          >
            🔤 快速进入三上字母拼读
          </button>
          <button
            type="button"
            onClick={() => onOpenUnit('e2-1-people', 1)}
            className="touch-btn px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-black inline-flex items-center gap-1.5 hover:bg-violet-700"
          >
            🪄 体验三下 Magic-e 魔法变音
          </button>
          {activeMistakes > 0 && (
            <button
              type="button"
              onClick={onGoMistakes}
              className="touch-btn px-4 py-2 rounded-xl bg-rose-100 text-rose-800 text-xs font-black inline-flex items-center gap-1.5 hover:bg-rose-200"
            >
              <ClipboardCheck className="w-3.5 h-3.5" />
              去消灭 {activeMistakes} 道错题
            </button>
          )}
          <button
            type="button"
            onClick={onGoAnalytics}
            className="touch-btn px-4 py-2 rounded-xl bg-white border border-stone-200 text-stone-700 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-stone-50"
          >
            <BarChart3 className="w-3.5 h-3.5 text-violet-600" />
            家长学情诊断报告
          </button>
        </div>
      </div>

      {/* Term Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex bg-white p-1.5 rounded-2xl border border-[#E5DCC9] shadow-xs">
          <button
            type="button"
            onClick={() => setTerm('grade3-up')}
            className={`touch-btn px-5 py-2 rounded-xl text-sm font-black transition ${
              term === 'grade3-up'
                ? 'bg-sky-600 text-white shadow-xs'
                : 'text-stone-600 hover:bg-sky-50'
            }`}
          >
            📘 三年级上册（6 单元 · Aa–Zz 字母拼读）
          </button>
          <button
            type="button"
            onClick={() => setTerm('grade3-down')}
            className={`touch-btn px-5 py-2 rounded-xl text-sm font-black transition ${
              term === 'grade3-down'
                ? 'bg-violet-600 text-white shadow-xs'
                : 'text-stone-600 hover:bg-violet-50'
            }`}
          >
            📗 三年级下册（6 单元 · Magic-e 与 c/g 变音）
          </button>
        </div>
      </div>

      {/* 6 Unit Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {units.map((unit, idx) => {
          const unitStars = unit.knowledgePoints.reduce(
            (sum, kp) => sum + (learner.progressByKp[kp.id]?.stars ?? 0),
            0
          );
          const unitMaxStars = unit.knowledgePoints.length * 3;
          const pct = Math.round((unitStars / unitMaxStars) * 100);

          return (
            <motion.div
              key={unit.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04 }}
              className="paper-card rounded-3xl p-5 flex flex-col justify-between gap-4 hover:shadow-md transition"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${unit.color} text-white flex items-center justify-center text-2xl shadow-xs shrink-0`}
                    >
                      {unit.icon}
                    </div>
                    <div>
                      <div className="text-[11px] font-black text-stone-400">
                        {unit.unitNumberLabel}
                      </div>
                      <h2 className="english-display font-black text-lg text-stone-800 leading-tight">
                        {unit.titleEn}
                      </h2>
                      <div className="text-xs font-bold text-stone-500">{unit.titleZh}</div>
                    </div>
                  </div>
                </div>

                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-violet-50 border border-violet-200 text-[11px] font-black text-violet-700 english-display">
                  🎵 {unit.phonicsBadge}
                </div>

                <p className="text-xs text-stone-600 leading-relaxed">{unit.description}</p>

                {/* Sample vocab pills */}
                <div className="flex flex-wrap gap-1.5">
                  {unit.vocab.slice(0, 4).map((v) => (
                    <span
                      key={v.word}
                      className="px-2 py-0.5 rounded-lg bg-stone-100 text-stone-700 text-[11px] font-bold"
                    >
                      {v.emoji} {v.word}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-stone-100">
                <div className="flex items-center justify-between text-xs font-bold text-stone-500">
                  <span className="inline-flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                    {unitStars} / {unitMaxStars} 星
                  </span>
                  <span>掌握度 {pct}%</span>
                </div>
                <div className="h-2 rounded-full bg-stone-100 overflow-hidden">
                  <div
                    className={`h-full bg-gradient-to-r ${unit.color}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => onOpenUnit(unit.id, 0)}
                  className="touch-btn w-full py-2.5 rounded-2xl bg-stone-900 text-white font-black text-sm inline-flex items-center justify-center gap-1.5 hover:bg-stone-800 transition"
                >
                  开始探索
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
