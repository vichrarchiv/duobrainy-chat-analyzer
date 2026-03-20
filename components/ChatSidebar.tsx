'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { listSavedAnalyses, deleteAnalysis } from '@/lib/storage';
import { useStore } from '@/lib/store';
import ThemeToggle from './ThemeToggle';

type SavedEntry = ReturnType<typeof listSavedAnalyses>[number];

export default function ChatSidebar() {
  const [entries, setEntries] = useState<SavedEntry[]>([]);
  const { loadSavedAnalysis, currentAnalysisId, parsedChat } = useStore();
  const router = useRouter();
  const pathname = usePathname();
  const isHome = pathname === '/';
  const hasChatLoaded = !!parsedChat;

  const refresh = () => setEntries(listSavedAnalyses());

  useEffect(() => {
    refresh();
  }, [currentAnalysisId]);

  const handleLoad = (id: string) => {
    if (loadSavedAnalysis(id)) {
      router.push('/dashboard');
    }
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    deleteAnalysis(id);
    refresh();
  };

  const handleHome = () => {
    if (isHome && hasChatLoaded) {
      router.push('/dashboard');
    } else if (!isHome) {
      router.push('/');
    }
  };

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString('de-DE', {
      day: '2-digit',
      month: '2-digit',
      year: '2-digit',
    });

  return (
    <aside className="w-64 shrink-0 border-l border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-[#141418] flex flex-col h-full">
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <h2 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
          Gespeicherte Chats
        </h2>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {entries.length === 0 && (
          <p className="text-xs text-gray-400 dark:text-gray-600 p-2">
            Noch keine Chats gespeichert
          </p>
        )}
        {entries.map((entry) => {
          const isActive = currentAnalysisId === entry.id;
          return (
            <button
              key={entry.id}
              onClick={() => handleLoad(entry.id)}
              className={`w-full text-left rounded-lg px-3 py-2.5 transition-colors group relative
                ${
                  isActive
                    ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-900 dark:text-blue-200'
                    : 'hover:bg-gray-100 dark:hover:bg-gray-800'
                }
              `}
            >
              <p className="font-medium text-sm truncate">
                {entry.label || entry.participants.join(' & ')}
              </p>
              {entry.label && (
                <p className="text-xs text-gray-400 truncate">
                  {entry.participants.join(' & ')}
                </p>
              )}
              <p className="text-xs text-gray-500 dark:text-gray-500">
                {formatDate(entry.startDate)} – {formatDate(entry.endDate)} &middot;{' '}
                {entry.totalMessages.toLocaleString('de-DE')}
              </p>
              <span
                onClick={(e) => handleDelete(entry.id, e)}
                className="absolute top-2 right-2 text-xs text-gray-300 dark:text-gray-600
                  hover:text-red-500 dark:hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                title="Löschen"
              >
                &times;
              </span>
            </button>
          );
        })}
      </div>

      {/* Bottom buttons */}
      <div className="p-3 border-t border-gray-200 dark:border-gray-700 flex gap-2">
        <button
          onClick={handleHome}
          disabled={isHome && !hasChatLoaded}
          className={`flex-1 px-3 py-2 text-sm font-medium rounded-lg transition-colors
            ${
              isHome && !hasChatLoaded
                ? 'bg-gray-100 dark:bg-gray-800 text-gray-300 dark:text-gray-600 cursor-default'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
            }
          `}
        >
          {isHome && hasChatLoaded ? 'Ergebnis' : 'Home'}
        </button>
        <div className="flex-1">
          <ThemeToggle />
        </div>
      </div>
    </aside>
  );
}
