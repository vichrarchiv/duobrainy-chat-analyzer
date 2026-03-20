'use client';

import { ActivityHeatmapData } from '@/types';

interface Props {
  data: ActivityHeatmapData[];
}

const DAY_LABELS = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];

export default function ActivityHeatmap({ data }: Props) {
  const maxCount = Math.max(...data.map((d) => d.count), 1);

  function getColor(count: number): string {
    if (count === 0) return 'bg-gray-100 dark:bg-gray-800';
    const intensity = count / maxCount;
    if (intensity < 0.25) return 'bg-blue-200 dark:bg-blue-900';
    if (intensity < 0.5) return 'bg-blue-400 dark:bg-blue-700';
    if (intensity < 0.75) return 'bg-blue-500 dark:bg-blue-500';
    return 'bg-blue-700 dark:bg-blue-300';
  }

  // Show every 3rd hour label
  const hourLabels = Array.from({ length: 24 }, (_, i) => i);

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[400px]">
        {/* Hour labels */}
        <div className="flex ml-8 mb-1">
          {hourLabels.map((h) => (
            <div key={h} className="flex-1 text-center text-[10px] text-gray-400">
              {h % 3 === 0 ? h : ''}
            </div>
          ))}
        </div>

        {/* Grid */}
        {DAY_LABELS.map((dayLabel, dayIndex) => (
          <div key={dayIndex} className="flex items-center gap-1 mb-1">
            <span className="w-7 text-xs text-gray-500 text-right">{dayLabel}</span>
            <div className="flex flex-1 gap-[2px]">
              {hourLabels.map((hour) => {
                const cell = data.find((d) => d.day === dayIndex && d.hour === hour);
                const count = cell?.count || 0;
                return (
                  <div
                    key={hour}
                    className={`flex-1 aspect-square rounded-sm ${getColor(count)}`}
                    title={`${dayLabel} ${hour}:00 — ${count} Nachrichten`}
                  />
                );
              })}
            </div>
          </div>
        ))}

        {/* Legend */}
        <div className="flex items-center justify-end gap-1 mt-3 text-[10px] text-gray-400">
          <span>Weniger</span>
          <div className="w-3 h-3 rounded-sm bg-gray-100 dark:bg-gray-800" />
          <div className="w-3 h-3 rounded-sm bg-blue-200 dark:bg-blue-900" />
          <div className="w-3 h-3 rounded-sm bg-blue-400 dark:bg-blue-700" />
          <div className="w-3 h-3 rounded-sm bg-blue-500 dark:bg-blue-500" />
          <div className="w-3 h-3 rounded-sm bg-blue-700 dark:bg-blue-300" />
          <span>Mehr</span>
        </div>
      </div>
    </div>
  );
}
