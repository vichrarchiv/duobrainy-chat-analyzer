'use client';

import { ParticipantMetrics } from '@/types';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface Props {
  participants: ParticipantMetrics[];
}

const COLORS = ['#3b82f6', '#f59e0b', '#10b981', '#ef4444'];

export default function ResponseTimeChart({ participants }: Props) {
  if (participants.length === 0) return null;

  // Build chart data from distribution
  const ranges = participants[0].responseTime.distribution.map((d) => d.range);
  const chartData = ranges.map((range, i) => {
    const entry: Record<string, string | number> = { range };
    for (const p of participants) {
      entry[p.name] = p.responseTime.distribution[i]?.count || 0;
    }
    return entry;
  });

  return (
    <ResponsiveContainer width="100%" height={250}>
      <BarChart data={chartData}>
        <XAxis dataKey="range" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} />
        <Tooltip />
        <Legend />
        {participants.map((p, i) => (
          <Bar
            key={p.name}
            dataKey={p.name}
            fill={COLORS[i % COLORS.length]}
            radius={[4, 4, 0, 0]}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}
