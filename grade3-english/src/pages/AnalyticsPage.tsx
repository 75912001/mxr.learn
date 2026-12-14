import React, { useRef, useState } from 'react';
import {
  BarChart3,
  Download,
  RotateCcw,
  Upload,
  UserPen,
} from 'lucide-react';
import type { SkillDomain } from '../types/curriculum';
import type { LearningStore } from '../types/learning';
import { useLearning } from '../context/LearningContext';
import { getMisconceptionById } from '../engine/misconceptionAnalyzer';
import { getAllKnowledgePoints } from '../units/catalog';
import { exportStoreAsFile } from '../services/storage';

const DOMAIN_META: Array<{ id: SkillDomain; label: string; color: string; desc: string }> = [
  { id: 'phonics', label: '自然拼读 Phonics', color: 'from-violet-500 to-purple-600', desc: '26 字母音、Magic-e 与 c/g 硬软音' },
  { id: 'vocab', label: '词汇与拼写 Vocabulary', color: 'from-rose-500 to-pink-500', desc: '核心词听读辨析与四线三格拼写' },
  { id: 'dialogue', label: '情景交际 Dialogue', color: 'from-sky-500 to-blue-600', desc: '问候、动物园、点餐、寻宝与义卖对话' },
  { id: 'grammar', label: '句型与语法 Grammar', color: 'from-emerald-500 to-teal-600', desc: 'a/an/复数、have/has、方位介词与语序' },
];

export const AnalyticsPage: React.FC = () => {
  const { store, learner, renameLearner, importStoreData, resetLearnerData } = useLearning();
  const [nameInput, setNameInput] = useState(learner.name);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const allKps = getAllKnowledgePoints();
  const mistakes = Object.values(learner.mistakes);

  // Aggregate misconceptions ranked by frequency
  const miscCountMap = new Map<string, number>();
  for (const m of mistakes) {
    if (!m.mastered) {
      miscCountMap.set(m.misconceptionId, (miscCountMap.get(m.misconceptionId) ?? 0) + m.wrongCount);
    }
  }
  const topMisconceptions = Array.from(miscCountMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([id, count]) => ({ def: getMisconceptionById(id), count }));

  const domainScores = DOMAIN_META.map((d) => {
    const kps = allKps.filter((k) => k.domain === d.id);
    // Vocab is tested across phonics & sentence KPs, so also reflect sessions & accuracy
    const relevantKps = kps.length > 0 ? kps : allKps;
    const totalAcc = relevantKps.reduce(
      (sum, kp) => sum + (learner.progressByKp[kp.id]?.bestAccuracy ?? 0),
      0
    );
    const activeWrong = mistakes.filter((m) => !m.mastered && m.domain === d.id).length;
    const avg = Math.round(totalAcc / Math.max(relevantKps.length, 1));
    return { ...d, avg, activeWrong };
  });

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as LearningStore;
        if (parsed?.version === 1) {
          importStoreData(parsed);
          setStatusMsg('✅ 学习档案已成功导入并自动同步到本地 JSON！');
        } else {
          setStatusMsg('⚠️ 文件格式不匹配，请选择本程序导出的学习档案 JSON。');
        }
      } catch {
        setStatusMsg('⚠️ 解析 JSON 失败，请检查文件是否完整。');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6">
      <div className="paper-card rounded-3xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-stone-800 flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-violet-600" />
            英语四大核心能力学情与家长辅导
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            基于本地错因模型自动定位孩子的英语薄弱环节，并生成 5 分钟家庭亲子英语互动建议。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => exportStoreAsFile(store)}
            className="touch-btn px-4 py-2 rounded-xl bg-sky-600 text-white text-xs font-black inline-flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            导出 JSON 档案
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="touch-btn px-4 py-2 rounded-xl bg-white border border-stone-200 text-stone-700 text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Upload className="w-4 h-4" />
            导入档案
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={handleImportFile}
          />
        </div>
      </div>

      {statusMsg && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-bold text-emerald-800">
          {statusMsg}
        </div>
      )}

      {/* 4 Competency Bars */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {domainScores.map((d) => (
          <div key={d.id} className="paper-card rounded-3xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-black text-base text-stone-800">{d.label}</div>
                <div className="text-xs text-stone-500">{d.desc}</div>
              </div>
              <div className="text-right">
                <div className="text-xl font-black text-stone-800">{d.avg}%</div>
                <div className="text-[11px] font-bold text-rose-500">
                  待消灭错题 {d.activeWrong}
                </div>
              </div>
            </div>
            <div className="h-3 rounded-full bg-stone-100 overflow-hidden">
              <div
                className={`h-full bg-gradient-to-r ${d.color} transition-all`}
                style={{ width: `${Math.max(4, d.avg)}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Parent Misconception Guidance */}
      <div className="paper-card rounded-3xl p-6 space-y-4">
        <h2 className="font-black text-lg text-stone-800">🩺 高频错因诊断与家庭亲子辅导建议</h2>
        {topMisconceptions.length === 0 ? (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-5 text-sm font-bold text-emerald-800">
            目前没有高频薄弱错因！建议每天陪孩子玩 1 个单元的“矢量实验室 + 6 题闯关”，系统会自动生成专属学情画像。
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {topMisconceptions.map(({ def, count }) => (
              <div
                key={def.id}
                className="rounded-2xl bg-amber-50/50 border border-amber-200 p-4 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="font-black text-sm text-rose-700">{def.name}</span>
                  <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-xs font-black">
                    累计 {count} 次
                  </span>
                </div>
                <div className="text-xs text-stone-700">
                  <strong>家长点拨：</strong>
                  {def.parentGuidance}
                </div>
                <div className="text-xs text-emerald-800 bg-white rounded-xl p-2.5 border border-emerald-100">
                  <strong>🎲 5 分钟家庭小活动：</strong>
                  {def.homeActivity}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Learner Settings */}
      <div className="paper-card rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <UserPen className="w-4 h-4 text-stone-500" />
          <span className="text-sm font-bold text-stone-700">学习者昵称：</span>
          <input
            type="text"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-stone-300 text-sm font-bold text-stone-800 w-36"
          />
          <button
            type="button"
            onClick={() => {
              renameLearner(nameInput);
              setStatusMsg('✅ 昵称已保存！');
            }}
            className="px-3.5 py-1.5 rounded-xl bg-stone-900 text-white text-xs font-bold"
          >
            保存昵称
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            if (window.confirm('确定清空当前学习记录并重置为初始状态吗？')) {
              resetLearnerData();
              setStatusMsg('🧹 学习记录已清空重置。');
            }
          }}
          className="px-3.5 py-2 rounded-xl border border-rose-200 text-rose-600 text-xs font-bold inline-flex items-center gap-1 hover:bg-rose-50"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          清空全部学习记录
        </button>
      </div>
    </div>
  );
};
