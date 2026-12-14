import React, { useState } from 'react';
import type { LabPreset } from './types/curriculum';
import { LearningProvider, useLearning } from './context/LearningContext';
import { initAllQuestionPools } from './units/catalog';
import { AppShell, type NavTab } from './components/layout/AppShell';
import { HomePage } from './pages/HomePage';
import { UnitLearnPage } from './pages/UnitLearnPage';
import { MistakeBookPage } from './pages/MistakeBookPage';
import { AnalyticsPage } from './pages/AnalyticsPage';

// Register deterministic 100-question pools immediately on module load
initAllQuestionPools();

const MainApp: React.FC = () => {
  const { loading } = useLearning();
  const [tab, setTab] = useState<NavTab>('home');
  const [activeUnitId, setActiveUnitId] = useState<string>('u1-4-add-sub');
  const [unitInitialStep, setUnitInitialStep] = useState<number>(0);
  const [pendingLabPreset, setPendingLabPreset] = useState<LabPreset | null>(null);

  const openUnit = (unitId: string, initialStep = 0) => {
    setActiveUnitId(unitId);
    setUnitInitialStep(initialStep);
    setPendingLabPreset(null);
    setTab('unit');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openLabWithPreset = (preset: LabPreset) => {
    setActiveUnitId(preset.unitId);
    setUnitInitialStep(1);
    setPendingLabPreset({ ...preset });
    setTab('unit');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="paper-card rounded-3xl px-8 py-6 text-center space-y-2">
          <div className="text-3xl animate-bounce">📐</div>
          <div className="font-black text-stone-700">正在加载本地学习档案与教具...</div>
        </div>
      </div>
    );
  }

  return (
    <AppShell
      activeTab={tab}
      onNavigate={(nextTab) => {
        setTab(nextTab);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }}
    >
      {tab === 'home' && (
        <HomePage
          onOpenUnit={openUnit}
          onGoMistakes={() => setTab('mistakes')}
          onGoAnalytics={() => setTab('analytics')}
        />
      )}

      {tab === 'unit' && (
        <UnitLearnPage
          unitId={activeUnitId}
          initialStep={unitInitialStep}
          initialPreset={pendingLabPreset}
          onBackHome={() => setTab('home')}
          onOpenLabWithPreset={openLabWithPreset}
        />
      )}

      {tab === 'mistakes' && (
        <MistakeBookPage
          onOpenLabWithPreset={openLabWithPreset}
          onGoHome={() => setTab('home')}
        />
      )}

      {tab === 'analytics' && <AnalyticsPage />}
    </AppShell>
  );
};

export default function App() {
  return (
    <LearningProvider>
      <MainApp />
    </LearningProvider>
  );
}
