'use client';

import { useStore } from '@/lib/store';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { AnalysisModuleKey } from '@/types';
import MetricsDashboard from '@/components/MetricsDashboard';
import AnalysisView from '@/components/AnalysisView';
import { analyzeModule } from '@/lib/analyzer';

const MODULES: { key: AnalysisModuleKey; label: string; icon: string }[] = [
  { key: 'neurodiverse', label: 'Neurodivergenz', icon: '🧠' },
  { key: 'toxic', label: 'Toxische Muster', icon: '⚠️' },
  { key: 'attachment', label: 'Bindungsstile', icon: '🔗' },
  { key: 'compatibility', label: 'Kompatibilität', icon: '💡' },
  { key: 'chronicle', label: 'Emotionale Chronik', icon: '📖' },
];

export default function Dashboard() {
  const {
    parsedChat,
    metrics,
    analyses,
    isAnalyzing,
    analyzingModule,
    analysisError,
    activeTab,
    currentAnalysisId,
    setActiveTab,
    setModuleResult,
    setIsAnalyzing,
    setAnalysisError,
    saveCurrentAnalysis,
  } = useStore();
  const router = useRouter();

  useEffect(() => {
    if (!parsedChat || !metrics) {
      router.push('/');
    }
  }, [parsedChat, metrics, router]);

  if (!parsedChat || !metrics) return null;

  const handleAnalyze = async (moduleKey: AnalysisModuleKey) => {
    setIsAnalyzing(true, moduleKey);
    setAnalysisError(null);
    setActiveTab(moduleKey);
    try {
      const result = await analyzeModule({
        metrics,
        messages: parsedChat.messages.map((m) => ({
          ...m,
          timestamp: new Date(m.timestamp),
        })),
        module: moduleKey,
      });
      setModuleResult(moduleKey, result);
    } catch (e) {
      setAnalysisError(e instanceof Error ? e.message : 'Analyse fehlgeschlagen');
    }
  };

  const handleSave = () => {
    saveCurrentAnalysis();
  };

  const isModuleTab = activeTab !== 'metrics';
  const activeModuleKey = isModuleTab ? (activeTab as AnalysisModuleKey) : null;
  const activeModuleData = activeModuleKey ? analyses[activeModuleKey] : null;
  const hasAnyAnalysis = Object.values(analyses).some(Boolean);

  return (
    <main className="flex-1 p-6 max-w-6xl mx-auto w-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">
            {parsedChat.label || 'Chat-Analyse'}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {parsedChat.participants.join(' & ')} &middot;{' '}
            {parsedChat.totalMessages.toLocaleString('de-DE')} Nachrichten &middot;{' '}
            {metrics.totalDays} Tage
          </p>
        </div>
        <div className="flex gap-3">
          {currentAnalysisId ? (
            <span className="px-4 py-2 text-sm text-green-600 dark:text-green-400 font-medium">
              Gespeichert
            </span>
          ) : (
            <button
              onClick={handleSave}
              className="px-4 py-2 bg-green-600 text-white rounded-lg font-medium
                hover:bg-green-700 transition-colors text-sm"
            >
              Speichern
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 mb-6 bg-gray-100 dark:bg-[#1e1e24] rounded-lg p-1">
        <TabButton
          active={activeTab === 'metrics'}
          onClick={() => setActiveTab('metrics')}
        >
          Metriken
        </TabButton>
        {MODULES.map((m) => (
          <TabButton
            key={m.key}
            active={activeTab === m.key}
            onClick={() => {
              if (analyses[m.key]) {
                setActiveTab(m.key);
              } else {
                handleAnalyze(m.key);
              }
            }}
            disabled={isAnalyzing && analyzingModule !== m.key}
            badge={analyses[m.key] ? true : false}
          >
            <span className="mr-1">{m.icon}</span>
            {m.label}
            {isAnalyzing && analyzingModule === m.key && (
              <span className="ml-1.5 inline-block w-3 h-3 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
            )}
          </TabButton>
        ))}
      </div>

      {/* Error */}
      {analysisError && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-xl text-red-700 dark:text-red-400 text-sm">
          {analysisError}
          {activeModuleKey && !activeModuleData && (
            <button
              onClick={() => handleAnalyze(activeModuleKey)}
              className="ml-3 underline hover:no-underline"
            >
              Nochmal versuchen
            </button>
          )}
        </div>
      )}

      {/* Content */}
      {activeTab === 'metrics' && (
        <MetricsDashboard metrics={metrics} chat={parsedChat} />
      )}

      {isModuleTab && isAnalyzing && analyzingModule === activeModuleKey && !activeModuleData && (
        <div className="text-center py-20">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4" />
          <p className="text-gray-500">
            Claude analysiert den Chat...
          </p>
          <p className="text-xs text-gray-400 mt-2">
            Das kann 30-60 Sekunden dauern
          </p>
        </div>
      )}

      {isModuleTab && activeModuleData && activeModuleKey && (
        <AnalysisView module={activeModuleKey} data={activeModuleData} />
      )}

      {/* Quick start hint when no analysis yet */}
      {activeTab === 'metrics' && !hasAnyAnalysis && (
        <div className="mt-8 text-center text-sm text-gray-400">
          Klicke auf einen Analyse-Tab oben, um eine KI-Analyse zu starten
        </div>
      )}
    </main>
  );
}

function TabButton({
  active,
  onClick,
  disabled,
  badge,
  children,
}: {
  active: boolean;
  onClick: () => void;
  disabled?: boolean;
  badge?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`px-3 py-2 rounded-md text-sm font-medium transition-colors flex items-center
        ${
          active
            ? 'bg-white dark:bg-[#2a2a32] shadow-sm'
            : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
        }
        ${disabled ? 'opacity-40 cursor-not-allowed' : ''}
        ${badge && !active ? 'text-blue-600 dark:text-blue-400' : ''}
      `}
    >
      {children}
    </button>
  );
}
