import { QuantitativeMetrics } from '@/types';

export function buildToxicPrompt(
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

  return `Du bist ein Psychologe spezialisiert auf toxische Beziehungsdynamiken und manipulative Kommunikationsmuster.

Analysiere den folgenden WhatsApp-Chatverlauf auf toxische und manipulative Muster.

WICHTIG:
- Stelle KEINE Diagnosen. Zeige Muster auf und erkläre sachlich, warum sie problematisch sein könnten.
- Belege jedes Muster mit konkreten Zitaten aus dem Chat.
- Bewerte die Konfidenz jedes Musters (low/medium/high).
- Sei differenziert: nicht jeder Konflikt ist toxisch.
- Antworte auf Deutsch.

## Quantitative Metriken
${participantSummary}

Nachrichten pro Tag: ${metrics.messagesPerDay}
Zeitraum: ${metrics.totalDays} Tage

## Chat-Ausschnitte
${chatExcerpts}

## Zu analysierende Muster

### Gaslighting
- Leugnen von Gesagtem, Realitätsverzerrung
- "Das habe ich nie gesagt", "Du übertreibst"

### DARVO (Deny, Attack, Reverse Victim and Offender)
- Anschuldigungen umdrehen, Opfer-Täter-Umkehr

### Stonewalling
- Emotionaler Rückzug, Gesprächsverweigerung
- Ignorieren von Nachrichten als Bestrafung (vs. normales Nicht-Antworten)

### Love Bombing
- Übermäßige Zuneigung, Idealisierung, Überschwänglichkeit
- Unverhältnismäßig starke Emotionen in früher Chatphase

### Passive Aggression
- Versteckte Kritik, Sarkasmus als Waffe
- "Ist ja nicht schlimm..." / "Mach ruhig..."

### Machtgefälle
- Wer bestimmt Themen? Wer entschuldigt sich häufiger?
- Asymmetrie in Nachrichtenlänge/Frequenz als Kontroll-Indikator

### Double Bind
- Widersprüchliche Botschaften, die den anderen in eine Lose-Lose-Situation bringen

### Boundary Violations
- Ignorieren von geäußerten Grenzen
- Druck nach Ablehnung, Nicht-Akzeptieren von "Nein"

WICHTIG: Antworte NUR mit validem JSON. Keine Erklärungen davor oder danach. Escape alle Sonderzeichen in Strings korrekt (Zeilenumbrüche als \\n, Anführungszeichen als \\"). Format:
{
  "patterns": [
    {
      "name": "Muster-Name (z.B. Gaslighting, Stonewalling)",
      "description": "Beschreibung des erkannten Musters",
      "confidence": "low|medium|high",
      "evidence": [
        { "quote": "Zitat aus dem Chat", "timestamp": "Zeitstempel", "sender": "Name" }
      ],
      "category": "Gaslighting|DARVO|Stonewalling|Love Bombing|Passive Aggression|Machtgefälle|Double Bind|Boundary Violation"
    }
  ],
  "power_dynamic": "Beschreibung der Machtdynamik zwischen beiden Teilnehmern",
  "summary": "Zusammenfassende Einschätzung der toxischen Muster",
  "disclaimer": "Hinweis, dass dies keine psychologische Bewertung ist und Kontext fehlen kann"
}`;
}
