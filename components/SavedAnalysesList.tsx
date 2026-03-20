'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { listSavedAnalyses, deleteAnalysis } from '@/lib/storage';
import { useStore } from '@/lib/store';

type SavedEntry = ReturnType<typeof listSavedAnalyses>[number];

export default function SavedAnalysesList() {
  const [entries, setEntries] = useState<SavedEntry[]>([]);
  const { loadSavedAnalysis } = useStore();
  const router = useRouter();

  useEffect(() => {
    setEntries(listSavedAnalyses());
  }, []);

  if (entries.length === 0) return null;

  const handleLoad = (id: string) => {
    if (loadSavedAnalysis(id)) {
      router.push('/dashboard');
    }
  };

  const handleDelete = (id: string) => {
    deleteAnalysis(id);
    setEntries(listSavedAnalyses());
  };

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString('de-DE', {
      day: '2-digit',
      month: '2-digit',
      year: '2-digit',
    });

  return (
    <div className="w-full max-w-xl mx-auto mt-8">
      <h2 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3">
        Gespeicherte Analysen
      </h2>
      <div className="space-y-2">
        {entries.map((e) => (
          <div
            key={e.id}
            className="flex items-center justify-between bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl px-4 py-3 hover:border-gray-300 dark:hover:border-gray-700 transition-colors"
          >
            <button
              onClick={() => handleLoad(e.id)}
              className="flex-1 text-left"
            >
              <p className="font-medium text-sm">
                {e.label || e.participants.join(' & ')}
              </p>
              {e.label && (
                <p className="text-xs text-gray-400">
                  {e.participants.join(' & ')}
                </p>
              )}
              <p className="text-xs text-gray-500">
                {formatDate(e.startDate)} – {formatDate(e.endDate)} &middot;{' '}
                {e.totalMessages.toLocaleString('de-DE')} Nachrichten
              </p>
            </button>
            <button
              onClick={() => handleDelete(e.id)}
              className="ml-3 text-xs text-gray-400 hover:text-red-500 transition-colors"
              title="Löschen"
            >
              &times;
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
