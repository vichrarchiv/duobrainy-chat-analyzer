import { ParsedChat, QuantitativeMetrics, AllAnalyses, SavedAnalysisEntry } from '@/types';

const STORAGE_KEY = 'wa-analyzer-saved';

function rehydrateDates(entry: SavedAnalysisEntry): SavedAnalysisEntry {
  const chat = entry.parsedChat;
  chat.startDate = new Date(chat.startDate);
  chat.endDate = new Date(chat.endDate);
  chat.messages = chat.messages.map((m) => ({
    ...m,
    timestamp: new Date(m.timestamp),
  }));
  entry.metrics.sessions = entry.metrics.sessions.map((s) => ({
    ...s,
    start: new Date(s.start),
    end: new Date(s.end),
  }));
  return entry;
}

function readAll(): SavedAnalysisEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeAll(entries: SavedAnalysisEntry[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch (e) {
    console.error('Failed to save to localStorage:', e);
  }
}

export function saveAnalysis(
  parsedChat: ParsedChat,
  metrics: QuantitativeMetrics,
  analyses: AllAnalyses
): string {
  const id = crypto.randomUUID();
  const entry: SavedAnalysisEntry = {
    id,
    label: parsedChat.label,
    participants: parsedChat.participants,
    startDate: parsedChat.startDate.toISOString(),
    endDate: parsedChat.endDate.toISOString(),
    totalMessages: parsedChat.totalMessages,
    savedAt: new Date().toISOString(),
    parsedChat,
    metrics,
    analyses,
  };
  const all = readAll();
  all.unshift(entry);
  writeAll(all);
  return id;
}

export function listSavedAnalyses(): Omit<SavedAnalysisEntry, 'parsedChat' | 'metrics' | 'analyses'>[] {
  return readAll().map(({ id, label, participants, startDate, endDate, totalMessages, savedAt }) => ({
    id,
    label,
    participants,
    startDate,
    endDate,
    totalMessages,
    savedAt,
  }));
}

export function loadAnalysis(id: string): SavedAnalysisEntry | null {
  const entry = readAll().find((e) => e.id === id);
  if (!entry) return null;
  // Migrate old format (single analysis field -> analyses)
  const migrated = entry as SavedAnalysisEntry & { analysis?: unknown };
  if (!migrated.analyses && migrated.analysis) {
    migrated.analyses = {
      neurodiverse: migrated.analysis as AllAnalyses['neurodiverse'],
      toxic: null,
      attachment: null,
      compatibility: null,
      chronicle: null,
    };
  }
  if (!migrated.analyses) {
    migrated.analyses = { neurodiverse: null, toxic: null, attachment: null, compatibility: null, chronicle: null };
  }
  return rehydrateDates(migrated);
}

export function deleteAnalysis(id: string): void {
  writeAll(readAll().filter((e) => e.id !== id));
}
