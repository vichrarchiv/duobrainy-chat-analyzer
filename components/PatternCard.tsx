'use client';

import { AnalysisPattern } from '@/types';

interface Props {
  pattern: AnalysisPattern;
}

const CONFIDENCE_COLORS = {
  low: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
  medium: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  high: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
};

const CONFIDENCE_LABELS = {
  low: 'Gering',
  medium: 'Mittel',
  high: 'Hoch',
};

export default function PatternCard({ pattern }: Props) {
  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800">
      <div className="flex items-start justify-between gap-3 mb-3">
        <h4 className="font-semibold text-base">{pattern.name}</h4>
        <span
          className={`text-xs px-2 py-1 rounded-full font-medium whitespace-nowrap ${CONFIDENCE_COLORS[pattern.confidence]}`}
        >
          {CONFIDENCE_LABELS[pattern.confidence]}
        </span>
      </div>

      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
        {pattern.description}
      </p>

      {pattern.evidence.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
            Belege
          </p>
          {pattern.evidence.map((e, i) => (
            <div
              key={i}
              className="text-sm bg-gray-50 dark:bg-gray-800 rounded-lg p-3 border-l-2 border-blue-400"
            >
              <p className="italic text-gray-700 dark:text-gray-300">
                &ldquo;{e.quote}&rdquo;
              </p>
              <p className="text-xs text-gray-400 mt-1">
                {e.sender} &middot; {e.timestamp}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
