'use client';

import { QuantitativeMetrics, ParsedChat } from '@/types';
import ActivityHeatmap from './charts/ActivityHeatmap';
import ResponseTimeChart from './charts/ResponseTimeChart';

interface Props {
  metrics: QuantitativeMetrics;
  chat: ParsedChat;
}

const DAY_NAMES = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];

export default function MetricsDashboard({ metrics, chat }: Props) {
  return (
    <div className="space-y-8">
      {/* Overview Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          label="Nachrichten"
          value={chat.totalMessages.toLocaleString('de-DE')}
        />
        <StatCard
          label="Zeitraum"
          value={`${metrics.totalDays} Tage`}
        />
        <StatCard
          label="Pro Tag"
          value={metrics.messagesPerDay.toString()}
        />
        <StatCard
          label="Sessions"
          value={metrics.sessions.length.toLocaleString('de-DE')}
        />
      </div>

      {/* Per-Participant Stats */}
      <div className="grid md:grid-cols-2 gap-6">
        {metrics.participants.map((p) => (
          <div
            key={p.name}
            className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800"
          >
            <h3 className="text-lg font-semibold mb-4">{p.name}</h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <MiniStat label="Nachrichten" value={p.messageCount.toLocaleString('de-DE')} />
              <MiniStat label="Ø Länge" value={`${p.avgMessageLength} Zeichen`} />
              <MiniStat label="Wörter gesamt" value={p.totalWords.toLocaleString('de-DE')} />
              <MiniStat label="Emojis" value={p.emojiCount.toLocaleString('de-DE')} />
              <MiniStat
                label="Antwortzeit (Median)"
                value={formatMinutes(p.responseTime.median)}
              />
              <MiniStat label="Initiierungen" value={p.initiationCount.toString()} />
            </div>
            {p.topEmojis.length > 0 && (
              <div className="mt-3 text-sm">
                <span className="text-gray-500">Top Emojis: </span>
                {p.topEmojis.slice(0, 5).map((e) => (
                  <span key={e.emoji} className="mr-1" title={`${e.count}x`}>
                    {e.emoji}
                  </span>
                ))}
              </div>
            )}
            {/* Peak activity */}
            <div className="mt-3 text-sm text-gray-500">
              Aktivster Tag:{' '}
              <span className="text-gray-900 dark:text-gray-100">
                {DAY_NAMES[p.messagesByDay.indexOf(Math.max(...p.messagesByDay))]}
              </span>
              {' | '}
              Aktivste Stunde:{' '}
              <span className="text-gray-900 dark:text-gray-100">
                {p.messagesByHour.indexOf(Math.max(...p.messagesByHour))}:00
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
          <h3 className="text-lg font-semibold mb-4">Aktivitäts-Heatmap</h3>
          <ActivityHeatmap data={metrics.activityHeatmap} />
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
          <h3 className="text-lg font-semibold mb-4">Antwortzeiten</h3>
          <ResponseTimeChart participants={metrics.participants} />
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-gray-200 dark:border-gray-800">
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-sm text-gray-500 mt-1">{label}</p>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-gray-500">{label}</p>
      <p className="font-medium">{value}</p>
    </div>
  );
}

function formatMinutes(min: number): string {
  if (min < 1) return `${Math.round(min * 60)}s`;
  if (min < 60) return `${Math.round(min)} min`;
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  return `${h}h ${m}m`;
}
