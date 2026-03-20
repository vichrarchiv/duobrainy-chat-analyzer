import { QuantitativeMetrics } from '@/types';

export function buildNeurodiversePrompt(
  metrics: QuantitativeMetrics,
  chatExcerpts: string
): string {
  const participantSummary = metrics.participants
    .map(
      (p) =>
        `${p.name}: ${p.messageCount} Nachrichten, Ø ${p.avgMessageLength} Zeichen, ` +
        `Antwortzeit Median: ${p.responseTime.median} min, ` +
        `Initiierungen: ${p.initiationCount}, Emojis: ${p.emojiCount}`
    )
    .join('\n');

  return `Du bist ein Psychologe und Kommunikationsanalyst, spezialisiert auf neurodivergente Kommunikationsmuster.

Analysiere den folgenden WhatsApp-Chatverlauf auf Muster, die auf ADHS, Autismus-Spektrum oder Hochsensibilität (HSP) hindeuten könnten.

WICHTIG:
- Stelle KEINE Diagnosen. Zeige Muster auf und erkläre, warum sie relevant sein könnten.
- Belege jedes Muster mit konkreten Zitaten aus dem Chat.
- Bewerte die Konfidenz jedes Musters (low/medium/high).
- Antworte auf Deutsch.

## Quantitative Metriken
${participantSummary}

Nachrichten pro Tag: ${metrics.messagesPerDay}
Zeitraum: ${metrics.totalDays} Tage
Sessions: ${metrics.sessions.length}

## Antwortzeit-Verteilung
${metrics.participants
  .map(
    (p) =>
      `${p.name}:\n${p.responseTime.distribution
        .map((d) => `  ${d.range}: ${d.count}`)
        .join('\n')}`
  )
  .join('\n')}

## Chat-Ausschnitte
${chatExcerpts}

## Analyse-Aufgaben

Analysiere BEIDE Teilnehmer separat. Für jeden Teilnehmer, prüfe:

### ADHS-Indikatoren
- Extrem schnelle Antworten (Impulsivität) vs. vergessene Nachrichten
- Nachrichten-Bursts (viele Nachrichten hintereinander)
- Abrupte Themenwechsel
- Nachschübe ("ach und noch...", "vergessen zu sagen...")
- Nachrichten zu ungewöhnlichen Zeiten (Zeitblindheit)
- Starke emotionale Schwankungen in kurzer Zeit

### Autismus-Spektrum-Indikatoren
- Hohe Direktheit, wenig Small Talk
- Info-Dumping (sehr lange, detaillierte Nachrichten zu einem Thema)
- Missverständnisse bei Ironie/Sarkasmus
- Auffällig regelmäßige Nachrichtenzeiten
- Wiederkehrende Spezialinteressen
- Nachfragen bei Mehrdeutigkeit

### Hochsensibilität (HSP)
- Lange, reflektierte Nachrichten mit emotionaler Tiefe
- Ausdrücke von Überforderung oder Rückzugsbedürfnis
- Häufiges Nachfragen nach Befinden, Empathie-Marker
- Pausen nach intensiven Gesprächsphasen

WICHTIG: Antworte NUR mit validem JSON. Keine Erklärungen davor oder danach. Escape alle Sonderzeichen in Strings korrekt (Zeilenumbrüche als \\n, Anführungszeichen als \\"). Format:
{
  "adhd": [
    {
      "name": "Muster-Name",
      "description": "Beschreibung des Musters",
      "confidence": "low|medium|high",
      "evidence": [
        { "quote": "Zitat aus dem Chat", "timestamp": "Zeitstempel", "sender": "Name" }
      ],
      "category": "ADHS"
    }
  ],
  "autism": [...],
  "hsp": [...],
  "summary": "Zusammenfassende Einschätzung der Kommunikationsmuster beider Teilnehmer",
  "disclaimer": "Hinweis, dass dies keine Diagnose ist"
}`;
}

export function selectChatExcerpts(
  messages: { timestamp: Date; sender: string; message: string; type: string }[],
  maxTokenEstimate: number = 8000
): string {
  const textMessages = messages.filter((m) => m.type === 'text');
  if (textMessages.length === 0) return '';

  // Strategy: take samples from beginning, middle, end, plus interesting segments
  const total = textMessages.length;
  const chunkSize = Math.min(50, Math.floor(total / 3));

  const sections: { label: string; messages: typeof textMessages }[] = [
    { label: 'ANFANG DES CHATS', messages: textMessages.slice(0, chunkSize) },
    {
      label: 'MITTE DES CHATS',
      messages: textMessages.slice(
        Math.floor(total / 2) - Math.floor(chunkSize / 2),
        Math.floor(total / 2) + Math.floor(chunkSize / 2)
      ),
    },
    { label: 'ENDE DES CHATS', messages: textMessages.slice(-chunkSize) },
  ];

  // Find burst sections (many messages in short time from one person)
  const bursts: typeof textMessages = [];
  for (let i = 0; i < textMessages.length - 5; i++) {
    const window = textMessages.slice(i, i + 6);
    const sameAuthor = window.every((m) => m.sender === window[0].sender);
    const timeSpan = window[5].timestamp.getTime() - window[0].timestamp.getTime();
    if (sameAuthor && timeSpan < 5 * 60 * 1000) {
      // 5 min window
      bursts.push(...window);
      i += 5; // skip ahead
    }
  }

  if (bursts.length > 0) {
    sections.push({
      label: 'NACHRICHTEN-BURSTS',
      messages: bursts.slice(0, chunkSize),
    });
  }

  // Find long messages (potential info-dumps)
  const longMessages = textMessages
    .filter((m) => m.message.length > 500)
    .slice(0, 10);
  if (longMessages.length > 0) {
    sections.push({ label: 'LANGE NACHRICHTEN', messages: longMessages });
  }

  // Find late-night messages
  const lateNight = textMessages.filter((m) => {
    const h = m.timestamp.getHours();
    return h >= 0 && h < 5;
  }).slice(0, 15);
  if (lateNight.length > 0) {
    sections.push({ label: 'NACHT-NACHRICHTEN (0-5 Uhr)', messages: lateNight });
  }

  let result = '';
  let estimatedTokens = 0;

  for (const section of sections) {
    const sectionText = `\n--- ${section.label} ---\n` +
      section.messages
        .map(
          (m) =>
            `[${m.timestamp.toLocaleString('de-DE')}] ${m.sender}: ${m.message}`
        )
        .join('\n');

    const tokens = sectionText.length / 4; // rough estimate
    if (estimatedTokens + tokens > maxTokenEstimate) break;
    result += sectionText;
    estimatedTokens += tokens;
  }

  return result;
}
