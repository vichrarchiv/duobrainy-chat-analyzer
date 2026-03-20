import { create } from 'zustand';
import { ParsedChat, QuantitativeMetrics, AllAnalyses, AnalysisModuleKey } from '@/types';
import { saveAnalysis, loadAnalysis } from './storage';

interface AppState {
  // Data
  parsedChat: ParsedChat | null;
  metrics: QuantitativeMetrics | null;
  analyses: AllAnalyses;
  currentAnalysisId: string | null;

  // UI State
  isAnalyzing: boolean;
  analyzingModule: AnalysisModuleKey | null;
  analysisError: string | null;
  activeTab: 'metrics' | AnalysisModuleKey;

  // Actions
  setParsedChat: (chat: ParsedChat) => void;
  setMetrics: (metrics: QuantitativeMetrics) => void;
  setModuleResult: (module: AnalysisModuleKey, result: unknown) => void;
  setIsAnalyzing: (loading: boolean, module?: AnalysisModuleKey | null) => void;
  setAnalysisError: (error: string | null) => void;
  setActiveTab: (tab: 'metrics' | AnalysisModuleKey) => void;
  saveCurrentAnalysis: () => string | null;
  loadSavedAnalysis: (id: string) => boolean;
  reset: () => void;
}

const EMPTY_ANALYSES: AllAnalyses = {
  neurodiverse: null,
  toxic: null,
  attachment: null,
  compatibility: null,
  chronicle: null,
};

export const useStore = create<AppState>((set, get) => ({
  parsedChat: null,
  metrics: null,
  analyses: { ...EMPTY_ANALYSES },
  currentAnalysisId: null,
  isAnalyzing: false,
  analyzingModule: null,
  analysisError: null,
  activeTab: 'metrics',

  setParsedChat: (chat) => set({ parsedChat: chat, currentAnalysisId: null }),
  setMetrics: (metrics) => set({ metrics }),

  setModuleResult: (module, result) =>
    set((state) => ({
      analyses: { ...state.analyses, [module]: result },
      isAnalyzing: false,
      analyzingModule: null,
      analysisError: null,
    })),

  setIsAnalyzing: (isAnalyzing, module = null) => set({ isAnalyzing, analyzingModule: module }),
  setAnalysisError: (analysisError) =>
    set(
      analysisError
        ? { analysisError, isAnalyzing: false, analyzingModule: null }
        : { analysisError: null }
    ),
  setActiveTab: (activeTab) => set({ activeTab }),

  saveCurrentAnalysis: () => {
    const { parsedChat, metrics, analyses } = get();
    if (!parsedChat || !metrics) return null;
    const id = saveAnalysis(parsedChat, metrics, analyses);
    set({ currentAnalysisId: id });
    return id;
  },

  loadSavedAnalysis: (id: string) => {
    const entry = loadAnalysis(id);
    if (!entry) return false;
    const hasAnyAnalysis = Object.values(entry.analyses).some(Boolean);
    set({
      parsedChat: entry.parsedChat,
      metrics: entry.metrics,
      analyses: entry.analyses,
      currentAnalysisId: entry.id,
      activeTab: hasAnyAnalysis ? 'neurodiverse' : 'metrics',
      isAnalyzing: false,
      analyzingModule: null,
      analysisError: null,
    });
    return true;
  },

  reset: () =>
    set({
      parsedChat: null,
      metrics: null,
      analyses: { ...EMPTY_ANALYSES },
      currentAnalysisId: null,
      isAnalyzing: false,
      analyzingModule: null,
      analysisError: null,
      activeTab: 'metrics',
    }),
}));
