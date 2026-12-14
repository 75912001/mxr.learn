import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  ClipboardCheck,
  HardDrive,
  Languages,
  Tablet,
  Turtle,
  X,
} from 'lucide-react';
import { useLearning } from '../../context/LearningContext';
import { fetchNetworkInfo, type NetworkInfo } from '../../services/storage';

export type NavTab = 'home' | 'unit' | 'mistakes' | 'analytics';

interface AppShellProps {
  activeTab: NavTab;
  onNavigate: (tab: NavTab) => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ activeTab, onNavigate, children }) => {
  const { learner, storageMode, updateSettings } = useLearning();
  const [showLanModal, setShowLanModal] = useState(false);
  const [netInfo, setNetInfo] = useState<NetworkInfo | null>(null);

  const activeMistakeCount = Object.values(learner.mistakes).filter((m) => !m.mastered).length;

  useEffect(() => {
    fetchNetworkInfo().then(setNetInfo);
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-30 bg-[#FAF7F0]/95 backdrop-blur border-b border-[#E5DCC9]">
        <div className="max-w-6xl mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          {/* Brand */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2.5 text-left group"
          >
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white flex items-center justify-center text-xl shadow-sm group-hover:scale-105 transition">
              🔤
            </div>
            <div>
              <div className="font-black text-base md:text-lg text-stone-800 leading-tight">
                MXR · 三年级英语互动实验室
              </div>
              <div className="text-[11px] font-semibold text-stone-500">
                人教版 PEP 2024 · 矢量拼读 &amp; 情景剧场
              </div>
            </div>
          </button>

          {/* Main Tabs */}
          <nav className="flex items-center gap-1.5 bg-white/90 p-1 rounded-2xl border border-[#E5DCC9] shadow-xs">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className={`touch-btn px-3.5 py-2 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 transition-colors ${
                activeTab === 'home' || activeTab === 'unit'
                  ? 'bg-sky-600 text-white shadow-sm'
                  : 'bg-transparent text-stone-600 hover:bg-sky-50'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              课程地图
            </button>

            <button
              type="button"
              onClick={() => onNavigate('mistakes')}
              className={`touch-btn px-3.5 py-2 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 transition-colors ${
                activeTab === 'mistakes'
                  ? 'bg-rose-500 text-white shadow-sm'
                  : 'bg-transparent text-stone-600 hover:bg-rose-50'
              }`}
            >
              <ClipboardCheck className="w-4 h-4" />
              错题本
              {activeMistakeCount > 0 && (
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[11px] font-black leading-none ${
                    activeTab === 'mistakes'
                      ? 'bg-white text-rose-600'
                      : 'bg-rose-500 text-white'
                  }`}
                >
                  {activeMistakeCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => onNavigate('analytics')}
              className={`touch-btn px-3.5 py-2 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 transition-colors ${
                activeTab === 'analytics'
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'bg-transparent text-stone-600 hover:bg-violet-50'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              学情与辅导
            </button>
          </nav>

          {/* English Audio & Tablet Controls */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                updateSettings({
                  accent: learner.settings.accent === 'en-US' ? 'en-GB' : 'en-US',
                })
              }
              title="切换美式/英式发音"
              className="touch-btn px-3 py-2 rounded-xl text-xs font-bold border border-stone-200 bg-white text-stone-700 hover:border-sky-300 inline-flex items-center gap-1"
            >
              <Languages className="w-3.5 h-3.5 text-sky-600" />
              {learner.settings.accent === 'en-US' ? '美音 US' : '英音 UK'}
            </button>

            <button
              type="button"
              onClick={() => updateSettings({ slowSpeech: !learner.settings.slowSpeech })}
              title="切换慢速清晰朗读"
              className={`touch-btn px-3 py-2 rounded-xl text-xs font-bold border inline-flex items-center gap-1 transition ${
                learner.settings.slowSpeech
                  ? 'bg-emerald-100 border-emerald-300 text-emerald-800'
                  : 'bg-white border-stone-200 text-stone-600 hover:border-emerald-300'
              }`}
            >
              <Turtle className="w-3.5 h-3.5" />
              {learner.settings.slowSpeech ? '慢速中' : '常速'}
            </button>

            <button
              type="button"
              onClick={() => setShowLanModal(true)}
              title="查看局域网平板访问地址与本地存盘状态"
              className="touch-btn px-3 py-2 rounded-xl text-xs font-bold border border-stone-200 bg-white text-stone-600 hover:border-amber-300 inline-flex items-center gap-1"
            >
              <Tablet className="w-3.5 h-3.5 text-amber-600" />
              平板同步
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6">{children}</main>

      <footer className="border-t border-[#EAE2D3] bg-[#FAF7F0]/80 py-3 px-4 text-center text-xs text-stone-500 flex flex-wrap items-center justify-center gap-3">
        <span className="inline-flex items-center gap-1 font-semibold">
          <HardDrive className="w-3.5 h-3.5 text-emerald-600" />
          {storageMode === 'local-file'
            ? '本地 JSON 自动存盘已连接（data/learning-store.json）'
            : '浏览器本地缓存模式'}
        </span>
        <span>·</span>
        <span>学习者：{learner.name}（{learner.gradeLabel}）</span>
      </footer>

      {/* LAN Tablet Modal */}
      {showLanModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="paper-card rounded-3xl max-w-md w-full p-6 space-y-4 animate-pop">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-lg text-stone-800 flex items-center gap-2">
                <Tablet className="w-5 h-5 text-sky-600" />
                局域网平板点读 &amp; 本地存盘
              </h3>
              <button
                type="button"
                onClick={() => setShowLanModal(false)}
                className="p-1.5 rounded-xl hover:bg-stone-100 text-stone-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-stone-600">
              电脑和 iPad / 平板连在同一个 Wi-Fi 下，用平板浏览器打开以下地址即可直接点读学习，进度自动写入电脑本地 JSON 存档：
            </p>
            <div className="rounded-2xl bg-sky-50 border border-sky-200 p-3.5 space-y-1.5 text-xs font-mono">
              <div className="font-sans font-bold text-sky-800 mb-1">可用访问地址：</div>
              {netInfo?.lanUrls && netInfo.lanUrls.length > 0 ? (
                netInfo.lanUrls.map((url) => (
                  <div key={url} className="bg-white px-2.5 py-1.5 rounded-lg border border-sky-100 text-sky-900">
                    {url}
                  </div>
                ))
              ) : (
                <div className="text-stone-500">本机地址：{netInfo?.localUrl ?? 'http://localhost:5174'}</div>
              )}
            </div>
            {netInfo?.storePath && (
              <div className="text-xs text-stone-500 break-all">
                存盘路径：<code className="bg-stone-100 px-1.5 py-0.5 rounded">{netInfo.storePath}</code>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
