import { QuantitativeMetrics } from '@/types';

export function buildCompatibilityPrompt(
  metrics: QuantitativeMetrics,
  chatExcerpts: string
): string {
  const participantSummary = metrics.participants
    .map(
      (p) =>
        `${p.name}: ${p.messageCount} Nachrichten, Ø ${p.avgMessageLength} Zeichen, ` +
        `Antwortzeit Median: ${p.responseTime.median} min, Initiierungen: ${p.initiationCount}, ` +
        `Emojis: ${p.emojiCount}`
    )
    .join('\n');

  return `Du bist ein Beziehungspsychologe spezialisiert auf Kommunikationskompatibilität und zwischenmenschliche Dynamiken.

Analysiere den folgenden WhatsApp-Chatverlauf auf Kompatibilitätsmerkmale.

WICHTIG:
- Belege jede Einschätzung mit konkreten Zitaten aus dem Chat.
- Bewerte die Konfidenz jedes Musters (low/medium/high).
- Sei ausgewogen: Stärken UND Herausforderungen benennen.
- Antworte auf Deutsch.

## Quantitative Metriken
${participantSummary}

Nachrichten pro Tag: ${metrics.messagesPerDay}
Zeitraum: ${metrics.totalDays} Tage

## Chat-Ausschnitte
${chatExcerpts}

## Analyse-Dimensionen

### Kommunikationsstil-Match
- Ähnliche oder komplementäre Nachrichtenlängen?
- Gleicher Grad an Formalität/Informalität?
- Matching in Emoji/Humor-Nutzung?
- Gesprächsrhythmus (synchron oder asynchron)

### Humor-Kompatibilität
- Gemeinsamer Humor? Lachen sie über die gleichen Dinge?
- Inside Jokes, spielerische Kommunikation?
- Wird Humor verstanden oder gibt es Missverständnisse?

### Bedürfnis-Kommunikation
- Werden Bedürfnisse direkt oder indirekt ausgedrückt?
- Wie wird auf Bedürfnisse des anderen reagiert?
- Gibt es eine Balance zwischen Geben und Nehmen?

### Emotionale Resonanz
- Spiegeln sie sich emotional?
- Werden emotionale Signale aufgegriffen?
- Gibt es emotionale Synchronität?

### Konfliktstil
- Wie werden Meinungsverschiedenheiten ausgetragen?
- Konstruktiv oder destruktiv?
- Repair-Versuche nach Konflikten?

WICHTIG: Antworte NUR mit validem JSON. Keine Erklärungen davor oder danach. Escape alle Sonderzeichen in Strings korrekt (Zeilenumbrüche als \\n, Anführungszeichen als \\"). Format:
{
  "communication_match": [
    {
      "name": "Aspekt-Name",
      "description": "Beschreibung",
      "confidence": "low|medium|high",
      "evidence": [
        { "quote": "Zitat", "timestamp": "Zeitstempel", "sender": "Name" }
      ],
      "category": "Kommunikation"
    }
  ],
  "humor_compatibility": [...],
  "needs_expression": [...],
  "overall_score": "Kurze Einschätzung der Gesamtkompatibilität",
  "summary": "Ausführliche Zusammenfassung der Kompatibilität mit Stärken und Herausforderungen",
  "disclaimer": "Hinweis, dass dies keine Bewertung der Beziehung ist"
}`;
}
