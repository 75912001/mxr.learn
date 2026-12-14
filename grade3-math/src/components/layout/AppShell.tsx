import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  ClipboardCheck,
  HardDrive,
  Tablet,
  Volume2,
  VolumeX,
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
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 bg-[#FAF7F0]/95 backdrop-blur border-b border-[#E5DCC9]">
        <div className="max-w-6xl mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          {/* Brand */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2.5 text-left group"
          >
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white flex items-center justify-center text-xl shadow-sm group-hover:scale-105 transition">
              📐
            </div>
            <div>
              <div className="font-black text-base md:text-lg text-stone-800 leading-tight">
                MXR · 三年级数学互动实验室
              </div>
              <div className="text-[11px] font-semibold text-stone-500">
                人教版 · 教具探索 &amp; 本地错因诊断
              </div>
            </div>
          </button>

          {/* Main Tabs */}
          <nav className="flex items-center gap-1.5 bg-white/90 p-1 rounded-2xl border border-[#E5DCC9] shadow-xs">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className={`touch-btn px-3.5 py-2 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 transition-colors duration-100 ${
                activeTab === 'home' || activeTab === 'unit'
                  ? 'bg-amber-500 text-white shadow-sm'
                  : 'bg-transparent text-stone-600 hover:bg-amber-50'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              课程地图
            </button>

            <button
              type="button"
              onClick={() => onNavigate('mistakes')}
              className={`touch-btn px-3.5 py-2 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 transition-colors duration-100 relative ${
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
              className={`touch-btn px-3.5 py-2 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 transition-colors duration-100 ${
                activeTab === 'analytics'
                  ? 'bg-sky-600 text-white shadow-sm'
                  : 'bg-transparent text-stone-600 hover:bg-sky-50'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              学情与辅导
            </button>
          </nav>

          {/* Utility Controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                updateSettings({ autoReadQuestion: !learner.settings.autoReadQuestion })
              }
              title="切换自动朗读题目"
              className={`touch-btn px-3 py-2 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 transition ${
                learner.settings.autoReadQuestion
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-white text-stone-600 border-stone-200 hover:bg-stone-50'
              }`}
            >
              {learner.settings.autoReadQuestion ? (
                <Volume2 className="w-4 h-4 text-emerald-600" />
              ) : (
                <VolumeX className="w-4 h-4 text-stone-400" />
              )}
              <span className="hidden sm:inline">
                {learner.settings.autoReadQuestion ? '自动读题: 开' : '自动读题: 关'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowLanModal(true)}
              title="同 Wi-Fi 平板访问与本地存盘信息"
              className="touch-btn px-3 py-2 rounded-xl text-xs font-bold bg-white border border-stone-200 hover:border-sky-300 text-stone-700 inline-flex items-center gap-1.5"
            >
              <Tablet className="w-4 h-4 text-sky-600" />
              <span className="hidden md:inline">平板连接</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6">{children}</main>

      {/* Subtle Local Storage Status Footer */}
      <footer className="border-t border-[#E5DCC9] bg-[#F5F0E4]/70 py-3 px-4 text-xs text-stone-500">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5">
            <HardDrive className="w-3.5 h-3.5 text-emerald-600" />
            <span>
              存储状态：
              <strong className="text-stone-700">
                {storageMode === 'local-file'
                  ? '本地 JSON 文件实时同步（data/learning-store.json）'
                  : '浏览器离线存储模式'}
              </strong>
            </span>
          </div>
          <span>完全本地运行 · 无云端依赖 · 适配电脑鼠标与平板触控</span>
        </div>
      </footer>

      {/* Tablet LAN Connection Modal */}
      {showLanModal && (
        <div
          className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowLanModal(false)}
        >
          <div
            className="paper-card rounded-3xl max-w-md w-full p-6 space-y-4 animate-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-stone-800 flex items-center gap-2">
                <Tablet className="w-5 h-5 text-sky-600" />
                平板 / 电脑局域网同步访问
              </h3>
              <button
                type="button"
                onClick={() => setShowLanModal(false)}
                className="p-1.5 rounded-xl hover:bg-stone-100 text-stone-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-stone-600 leading-relaxed">
              只要平板（iPad / 安卓平板）和这台电脑连在<strong>同一个 Wi-Fi</strong> 下，在平板浏览器地址栏输入下面任意局域网地址即可学习，错题与进度共用电脑上的同一份本地文件！
            </p>
            <div className="space-y-2">
              {netInfo?.lanUrls && netInfo.lanUrls.length > 0 ? (
                netInfo.lanUrls.map((url) => (
                  <div
                    key={url}
                    className="px-4 py-2.5 rounded-xl bg-sky-50 border border-sky-200 font-mono text-sm font-bold text-sky-900 select-all"
                  >
                    {url}
                  </div>
                ))
              ) : (
                <div className="px-4 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm text-stone-600">
                  本机访问：{window.location.origin}
                </div>
              )}
            </div>
            {netInfo?.storePath && (
              <div className="text-xs text-stone-500 bg-amber-50/70 p-3 rounded-xl border border-amber-200">
                <div className="font-bold text-amber-900 mb-1">本地数据存盘位置：</div>
                <div className="font-mono break-all">{netInfo.storePath}</div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
