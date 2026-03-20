import { QuantitativeMetrics } from '@/types';

export function buildChroniclePrompt(
  metrics: QuantitativeMetrics,
  chatExcerpts: string
): string {
  const participantSummary = metrics.participants
    .map(
      (p) =>
        `${p.name}: ${p.messageCount} Nachrichten, Ø ${p.avgMessageLength} Zeichen`
    )
    .join('\n');

  return `Du bist ein Psychologe und Beziehungschronist. Du erstellst emotionale Zeitverläufe aus Kommunikationsdaten.

Analysiere den folgenden WhatsApp-Chatverlauf und erstelle eine emotionale Chronik — ein Tagebuch der Beziehungsdynamik über Zeit.

WICHTIG:
- Identifiziere verschiedene Phasen der Kommunikation.
- Markiere Wendepunkte, Schlüsselmomente, Konflikte und Höhepunkte.
- Belege alles mit konkreten Zitaten.
- Antworte auf Deutsch.

## Quantitative Metriken
${participantSummary}

Nachrichten pro Tag: ${metrics.messagesPerDay}
Zeitraum: ${metrics.totalDays} Tage
Sessions: ${metrics.sessions.length}

## Chat-Ausschnitte
${chatExcerpts}

## Analyse-Aufgaben

### Emotionale Phasen
Teile den Chat-Zeitraum in emotionale Phasen ein:
- Kennenlernphase, Honeymoon-Phase, Vertiefung, Konflikte, Distanz, Versöhnung, etc.
- Jede Phase mit Zeitraum, Stimmung und Beschreibung

### Wendepunkte
Identifiziere Schlüsselmomente:
- Erste Konflikte
- Nähe-Durchbrüche
- Thematische Verschiebungen
- Veränderungen im Ton oder in der Frequenz
- Momente emotionaler Tiefe

### Stimmungsverlauf
- Generelle Richtung: Wird die Beziehung wärmer, kühler, oder pendelt sie?
- Gibt es Zyklen (z.B. wiederkehrende Konflikte)?

WICHTIG: Antworte NUR mit validem JSON. Keine Erklärungen davor oder danach. Escape alle Sonderzeichen in Strings korrekt (Zeilenumbrüche als \\n, Anführungszeichen als \\"). Format:
{
  "phases": [
    {
      "period": "Zeitraum (z.B. 'Februar 2026 - erste Woche')",
      "sentiment": "positive|neutral|negative|mixed",
      "description": "Beschreibung der Phase",
      "key_moments": [
        { "quote": "Zitat", "timestamp": "Zeitstempel", "sender": "Name" }
      ]
    }
  ],
  "turning_points": [
    {
      "name": "Wendepunkt-Name",
      "description": "Was passiert ist und warum es wichtig ist",
      "confidence": "low|medium|high",
      "evidence": [
        { "quote": "Zitat", "timestamp": "Zeitstempel", "sender": "Name" }
      ],
      "category": "Wendepunkt"
    }
  ],
  "summary": "Zusammenfassende Erzählung der emotionalen Reise",
  "disclaimer": "Hinweis, dass dies eine interpretative Analyse ist"
}`;
}
