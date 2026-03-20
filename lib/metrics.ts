import {
  ChatMessage,
  ParsedChat,
  ParticipantMetrics,
  ActivityHeatmapData,
  SessionCluster,
  QuantitativeMetrics,
  ResponseTimeStats,
} from '@/types';

const EMOJI_REGEX = /\p{Emoji_Presentation}|\p{Extended_Pictographic}/gu;

function extractEmojis(text: string): string[] {
  return text.match(EMOJI_REGEX) || [];
}

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function computeResponseTimes(
  messages: ChatMessage[],
  participant: string
): ResponseTimeStats {
  const times: number[] = [];
  const nonSystem = messages.filter((m) => m.type !== 'system');

  for (let i = 1; i < nonSystem.length; i++) {
    if (nonSystem[i].sender === participant && nonSystem[i - 1].sender !== participant) {
      const diff = (nonSystem[i].timestamp.getTime() - nonSystem[i - 1].timestamp.getTime()) / 1000 / 60; // minutes
      if (diff > 0 && diff < 60 * 24) {
        // cap at 24h to avoid skewing from day-long gaps
        times.push(diff);
      }
    }
  }

  if (times.length === 0) {
    return { median: 0, average: 0, min: 0, max: 0, distribution: [] };
  }

  const ranges = [
    { label: '<1 min', min: 0, max: 1 },
    { label: '1-5 min', min: 1, max: 5 },
    { label: '5-15 min', min: 5, max: 15 },
    { label: '15-60 min', min: 15, max: 60 },
    { label: '1-4h', min: 60, max: 240 },
    { label: '4-24h', min: 240, max: 1440 },
  ];

  const distribution = ranges.map((r) => ({
    range: r.label,
    count: times.filter((t) => t >= r.min && t < r.max).length,
  }));

  return {
    median: Math.round(median(times) * 10) / 10,
    average: Math.round((times.reduce((a, b) => a + b, 0) / times.length) * 10) / 10,
    min: Math.round(Math.min(...times) * 10) / 10,
    max: Math.round(Math.max(...times) * 10) / 10,
    distribution,
  };
}

function countInitiations(messages: ChatMessage[], participant: string): number {
  const SESSION_GAP = 4 * 60 * 60 * 1000; // 4 hours
  const nonSystem = messages.filter((m) => m.type !== 'system');
  let count = 0;

  for (let i = 0; i < nonSystem.length; i++) {
    if (nonSystem[i].sender !== participant) continue;
    if (i === 0) {
      count++;
      continue;
    }
    const gap = nonSystem[i].timestamp.getTime() - nonSystem[i - 1].timestamp.getTime();
    if (gap >= SESSION_GAP) count++;
  }

  return count;
}

function buildParticipantMetrics(
  messages: ChatMessage[],
  participant: string
): ParticipantMetrics {
  const myMessages = messages.filter(
    (m) => m.sender === participant && m.type === 'text'
  );

  const lengths = myMessages.map((m) => m.message.length);
  const words = myMessages.reduce(
    (sum, m) => sum + m.message.split(/\s+/).filter(Boolean).length,
    0
  );

  const allEmojis: Record<string, number> = {};
  let totalEmojis = 0;
  for (const m of myMessages) {
    for (const e of extractEmojis(m.message)) {
      allEmojis[e] = (allEmojis[e] || 0) + 1;
      totalEmojis++;
    }
  }
  const topEmojis = Object.entries(allEmojis)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([emoji, count]) => ({ emoji, count }));

  const messagesByHour = new Array(24).fill(0);
  const messagesByDay = new Array(7).fill(0);
  for (const m of myMessages) {
    messagesByHour[m.timestamp.getHours()]++;
    messagesByDay[m.timestamp.getDay()]++;
  }

  return {
    name: participant,
    messageCount: myMessages.length,
    avgMessageLength:
      lengths.length > 0
        ? Math.round(lengths.reduce((a, b) => a + b, 0) / lengths.length)
        : 0,
    totalWords: words,
    emojiCount: totalEmojis,
    topEmojis,
    initiationCount: countInitiations(messages, participant),
    responseTime: computeResponseTimes(messages, participant),
    messagesByHour,
    messagesByDay,
  };
}

function buildActivityHeatmap(messages: ChatMessage[]): ActivityHeatmapData[] {
  const heatmap: Record<string, number> = {};
  const textMessages = messages.filter((m) => m.type !== 'system');

  for (const m of textMessages) {
    const key = `${m.timestamp.getDay()}-${m.timestamp.getHours()}`;
    heatmap[key] = (heatmap[key] || 0) + 1;
  }

  const result: ActivityHeatmapData[] = [];
  for (let day = 0; day < 7; day++) {
    for (let hour = 0; hour < 24; hour++) {
      result.push({
        day,
        hour,
        count: heatmap[`${day}-${hour}`] || 0,
      });
    }
  }
  return result;
}

function detectSessions(messages: ChatMessage[]): SessionCluster[] {
  const SESSION_GAP = 4 * 60 * 60 * 1000; // 4 hours
  const nonSystem = messages.filter((m) => m.type !== 'system');
  if (nonSystem.length === 0) return [];

  const sessions: SessionCluster[] = [];
  let sessionStart = nonSystem[0];
  let sessionEnd = nonSystem[0];
  let sessionParticipants = new Set<string>();
  let sessionCount = 1;
  sessionParticipants.add(nonSystem[0].sender);

  for (let i = 1; i < nonSystem.length; i++) {
    const gap = nonSystem[i].timestamp.getTime() - nonSystem[i - 1].timestamp.getTime();
    if (gap >= SESSION_GAP) {
      sessions.push({
        start: sessionStart.timestamp,
        end: sessionEnd.timestamp,
        messageCount: sessionCount,
        participants: Array.from(sessionParticipants),
      });
      sessionStart = nonSystem[i];
      sessionParticipants = new Set();
      sessionCount = 0;
    }
    sessionEnd = nonSystem[i];
    sessionParticipants.add(nonSystem[i].sender);
    sessionCount++;
  }

  // Push last session
  sessions.push({
    start: sessionStart.timestamp,
    end: sessionEnd.timestamp,
    messageCount: sessionCount,
    participants: Array.from(sessionParticipants),
  });

  return sessions;
}

export function computeMetrics(chat: ParsedChat): QuantitativeMetrics {
  const totalDays = Math.max(
    1,
    Math.ceil(
      (chat.endDate.getTime() - chat.startDate.getTime()) / (1000 * 60 * 60 * 24)
    )
  );

  return {
    participants: chat.participants.map((p) =>
      buildParticipantMetrics(chat.messages, p)
    ),
    activityHeatmap: buildActivityHeatmap(chat.messages),
    sessions: detectSessions(chat.messages),
    totalDays,
    messagesPerDay: Math.round((chat.totalMessages / totalDays) * 10) / 10,
  };
}
