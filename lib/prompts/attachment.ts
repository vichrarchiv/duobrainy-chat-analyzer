import { QuantitativeMetrics } from '@/types';

export function buildAttachmentPrompt(
  metrics: QuantitativeMetrics,
  chatExcerpts: string
): string {
  const participantSummary = metrics.participants
    .map(
      (p) =>
        `${p.name}: ${p.messageCount} Nachrichten, Ø ${p.avgMessageLength} Zeichen, ` +
        `Antwortzeit Median: ${p.responseTime.median} min, Initiierungen: ${p.initiationCount}`
    )
    .join('\n');

  return `Du bist ein Psychologe spezialisiert auf Bindungstheorie und Attachment Styles nach Bowlby/Bartholomew.

Analysiere den folgenden WhatsApp-Chatverlauf auf Bindungsstile beider Teilnehmer.

WICHTIG:
- Stelle KEINE Diagnosen. Zeige Muster auf, die auf bestimmte Bindungsstile hindeuten könnten.
- Belege jedes Muster mit konkreten Zitaten aus dem Chat.
- Bewerte die Konfidenz jedes Musters (low/medium/high).
- Antworte auf Deutsch.

## Quantitative Metriken
${participantSummary}

Nachrichten pro Tag: ${metrics.messagesPerDay}
Zeitraum: ${metrics.totalDays} Tage

## Chat-Ausschnitte
${chatExcerpts}

## Bindungsstile und ihre Indikatoren

### Sicher (Secure)
- Klare Kommunikation von Bedürfnissen
- Komfortable Balance zwischen Nähe und Autonomie
- Konstruktive Konfliktlösung
- Emotionale Verfügbarkeit ohne Übergriffigkeit

### Ängstlich-ambivalent (Anxious-Preoccupied)
- Häufiges Rückversichern ("Ist alles ok?", "Bist du sauer?")
- Schnelle, lange Antworten — Angst vor Ablehnung
- Übermäßiges Entschuldigen
- Protest-Verhalten bei langsamen Antworten
- Idealisierung des Partners

### Vermeidend (Dismissive-Avoidant)
- Kurze, sachliche Antworten auf emotionale Nachrichten
- Themenwechsel bei emotionalen Themen
- Wenig Initiierung, aber responsive
- Betonung von Autonomie und Unabhängigkeit
- Unbehagen bei zu viel Nähe

### Ängstlich-vermeidend (Fearful-Avoidant/Disorganized)
- Wechsel zwischen Nähe-Suche und Rückzug
- Inkonsistente Kommunikationsmuster
- Hot-Cold-Dynamik
- Schwierigkeit, Vertrauen aufzubauen

## Interaktionsdynamik
Analysiere auch die Dynamik zwischen den Stilen:
- Anxious-Avoidant Trap (Verfolger-Distanzierer)
- Kommunikations-Asymmetrien
- Trigger-Reaktions-Muster

WICHTIG: Antworte NUR mit validem JSON. Keine Erklärungen davor oder danach. Escape alle Sonderzeichen in Strings korrekt (Zeilenumbrüche als \\n, Anführungszeichen als \\"). Format:
{
  "participants": [
    {
      "name": "Name",
      "style": "Secure|Anxious-Preoccupied|Dismissive-Avoidant|Fearful-Avoidant|Mixed",
      "indicators": [
        {
          "name": "Indikator-Name",
          "description": "Beschreibung",
          "confidence": "low|medium|high",
          "evidence": [
            { "quote": "Zitat", "timestamp": "Zeitstempel", "sender": "Name" }
          ],
          "category": "Attachment"
        }
      ]
    }
  ],
  "dynamic": "Beschreibung der Interaktionsdynamik zwischen beiden Bindungsstilen",
  "summary": "Zusammenfassende Einschätzung",
  "disclaimer": "Hinweis, dass dies keine Diagnose ist"
}`;
}
