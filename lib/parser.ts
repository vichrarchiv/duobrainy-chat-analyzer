import { ChatMessage, ParsedChat } from '@/types';

// WhatsApp export formats:
// [YYYY-MM-DD, HH:MM:SS] Sender: Message (ISO, newer exports)
// [DD.MM.YY, HH:MM:SS] Sender: Message  (German/EU)
// [M/D/YY, H:MM:SS AM] Sender: Message  (US)
// DD.MM.YY, HH:MM - Sender: Message     (German without brackets)
// M/D/YY, H:MM AM - Sender: Message     (US without brackets)

const LINE_PATTERNS = [
  // [YYYY-MM-DD, HH:MM:SS] Sender: Message (ISO format)
  /^\[(\d{4}-\d{2}-\d{2}),\s(\d{2}:\d{2}:\d{2})\]\s(.+?):\s([\s\S]*)$/,
  // [DD.MM.YY, HH:MM:SS] Sender: Message
  /^\[(\d{2}\.\d{2}\.\d{2}),\s(\d{2}:\d{2}:\d{2})\]\s(.+?):\s([\s\S]*)$/,
  // [M/D/YY, H:MM:SS AM/PM] Sender: Message
  /^\[(\d{1,2}\/\d{1,2}\/\d{2}),\s(\d{1,2}:\d{2}:\d{2}\s(?:AM|PM))\]\s(.+?):\s([\s\S]*)$/,
  // DD.MM.YY, HH:MM - Sender: Message
  /^(\d{2}\.\d{2}\.\d{2}),\s(\d{2}:\d{2})\s-\s(.+?):\s([\s\S]*)$/,
  // M/D/YY, H:MM AM/PM - Sender: Message
  /^(\d{1,2}\/\d{1,2}\/\d{2}),\s(\d{1,2}:\d{2}\s(?:AM|PM))\s-\s(.+?):\s([\s\S]*)$/,
  // DD.MM.YYYY, HH:MM - Sender: Message
  /^(\d{2}\.\d{2}\.\d{4}),\s(\d{2}:\d{2})\s-\s(.+?):\s([\s\S]*)$/,
];

const SYSTEM_PATTERNS = [
  // [YYYY-MM-DD, HH:MM:SS] System message (ISO format)
  /^\[(\d{4}-\d{2}-\d{2}),\s(\d{2}:\d{2}:\d{2})\]\s(?!.*?:\s)([\s\S]*)$/,
  // [DD.MM.YY, HH:MM:SS] System message (no colon-separated sender)
  /^\[(\d{2}\.\d{2}\.\d{2}),\s(\d{2}:\d{2}:\d{2})\]\s(?!.*?:\s)([\s\S]*)$/,
  // DD.MM.YY, HH:MM - System message
  /^(\d{2}\.\d{2}\.\d{2}),\s(\d{2}:\d{2})\s-\s(?!.*?:\s)([\s\S]*)$/,
  /^(\d{1,2}\/\d{1,2}\/\d{2}),\s(\d{1,2}:\d{2}\s(?:AM|PM))\s-\s(?!.*?:\s)([\s\S]*)$/,
  /^(\d{2}\.\d{2}\.\d{4}),\s(\d{2}:\d{2})\s-\s(?!.*?:\s)([\s\S]*)$/,
];

function parseDate(dateStr: string, timeStr: string): Date {
  let day: number, month: number, year: number;

  if (dateStr.includes('-')) {
    // ISO format: YYYY-MM-DD
    const parts = dateStr.split('-');
    year = parseInt(parts[0]);
    month = parseInt(parts[1]) - 1;
    day = parseInt(parts[2]);
  } else if (dateStr.includes('/')) {
    // US format: M/D/YY
    const parts = dateStr.split('/');
    month = parseInt(parts[0]) - 1;
    day = parseInt(parts[1]);
    year = parseInt(parts[2]);
  } else {
    // EU format: DD.MM.YY or DD.MM.YYYY
    const parts = dateStr.split('.');
    day = parseInt(parts[0]);
    month = parseInt(parts[1]) - 1;
    year = parseInt(parts[2]);
  }

  if (year < 100) year += 2000;

  let hours: number, minutes: number, seconds = 0;

  if (timeStr.includes('AM') || timeStr.includes('PM')) {
    const isPM = timeStr.includes('PM');
    const timePart = timeStr.replace(/\s*(AM|PM)/, '');
    const tParts = timePart.split(':');
    hours = parseInt(tParts[0]);
    minutes = parseInt(tParts[1]);
    if (tParts[2]) seconds = parseInt(tParts[2]);
    if (isPM && hours !== 12) hours += 12;
    if (!isPM && hours === 12) hours = 0;
  } else {
    const tParts = timeStr.split(':');
    hours = parseInt(tParts[0]);
    minutes = parseInt(tParts[1]);
    if (tParts[2]) seconds = parseInt(tParts[2]);
  }

  return new Date(year, month, day, hours, minutes, seconds);
}

function classifyMessage(text: string): ChatMessage['type'] {
  if (text === '<Medien ausgeschlossen>' || text === '<Media omitted>') return 'media';
  if (
    text === 'Diese Nachricht wurde gelöscht.' ||
    text === 'You deleted this message.' ||
    text === 'This message was deleted.'
  )
    return 'deleted';
  return 'text';
}

const SYSTEM_KEYWORDS = [
  'ende-zu-ende',
  'end-to-end encrypted',
  'verschlüsselt',
  'hat die gruppe',
  'created group',
  'changed the subject',
  'hat den betreff',
  'hat das gruppenbild',
  'changed this group',
  'nachrichten und anrufe sind ende-zu-ende-verschlüsselt',
  'messages and calls are end-to-end encrypted',
  'ist ein kontakt',
  'is a contact',
];

function isSystemMessage(text: string): boolean {
  const lower = text.toLowerCase();
  return SYSTEM_KEYWORDS.some((kw) => lower.includes(kw));
}

export function parseWhatsAppChat(content: string): ParsedChat {
  // Strip Unicode control characters (LTR mark U+200E, RTL mark U+200F, etc.)
  const cleaned = content.replace(/[\u200E\u200F\u200B\u200C\u200D\uFEFF]/g, '');
  const lines = cleaned.split('\n');
  const messages: ChatMessage[] = [];
  const participantSet = new Set<string>();

  let currentMessage: ChatMessage | null = null;

  for (const line of lines) {
    let matched = false;

    // Try system message patterns first
    for (const pattern of SYSTEM_PATTERNS) {
      const match = line.match(pattern);
      if (match) {
        if (currentMessage) messages.push(currentMessage);
        const msgText = match[3] || match[4] || '';
        if (isSystemMessage(msgText)) {
          currentMessage = {
            timestamp: parseDate(match[1], match[2]),
            sender: 'System',
            message: msgText,
            type: 'system',
          };
          matched = true;
          break;
        }
      }
    }

    if (matched) continue;

    // Try regular message patterns
    for (const pattern of LINE_PATTERNS) {
      const match = line.match(pattern);
      if (match) {
        if (currentMessage) messages.push(currentMessage);

        const sender = match[3];
        const text = match[4];
        const msgType = isSystemMessage(text) ? 'system' : classifyMessage(text);
        if (msgType !== 'system') participantSet.add(sender);

        currentMessage = {
          timestamp: parseDate(match[1], match[2]),
          sender,
          message: text,
          type: msgType,
        };
        matched = true;
        break;
      }
    }

    // If no pattern matched, it's a continuation of the previous message
    if (!matched && currentMessage) {
      currentMessage.message += '\n' + line;
    }
  }

  // Push last message
  if (currentMessage) messages.push(currentMessage);

  // Filter out system messages for participant detection
  const userMessages = messages.filter((m) => m.type !== 'system');
  const timestamps = userMessages.map((m) => m.timestamp);

  // Count messages per participant, filter out "guests" (< 1% of messages)
  const msgCounts: Record<string, number> = {};
  for (const m of userMessages) {
    msgCounts[m.sender] = (msgCounts[m.sender] || 0) + 1;
  }
  const threshold = userMessages.length * 0.01;
  const mainParticipants = Array.from(participantSet).filter(
    (p) => (msgCounts[p] || 0) >= threshold
  );

  return {
    messages,
    participants: mainParticipants.length > 0 ? mainParticipants : Array.from(participantSet),
    startDate: timestamps.length ? new Date(Math.min(...timestamps.map((t) => t.getTime()))) : new Date(),
    endDate: timestamps.length ? new Date(Math.max(...timestamps.map((t) => t.getTime()))) : new Date(),
    totalMessages: userMessages.length,
  };
}
