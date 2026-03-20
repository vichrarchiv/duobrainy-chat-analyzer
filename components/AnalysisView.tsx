'use client';

import {
  AnalysisModuleKey,
  NeurodiverseAnalysis,
  ToxicAnalysis,
  AttachmentAnalysis,
  CompatibilityAnalysis,
  EmotionalChronicle,
  AnalysisPattern,
} from '@/types';
import PatternCard from './PatternCard';

interface Props {
  module: AnalysisModuleKey;
  data: unknown;
}

export default function AnalysisView({ module, data }: Props) {
  if (!data) return null;

  switch (module) {
    case 'neurodiverse':
      return <NeurodiverseView data={data as NeurodiverseAnalysis} />;
    case 'toxic':
      return <ToxicView data={data as ToxicAnalysis} />;
    case 'attachment':
      return <AttachmentView data={data as AttachmentAnalysis} />;
    case 'compatibility':
      return <CompatibilityView data={data as CompatibilityAnalysis} />;
    case 'chronicle':
      return <ChronicleView data={data as EmotionalChronicle} />;
    default:
      return null;
  }
}

// --- Neurodiverse ---
function NeurodiverseView({ data }: { data: NeurodiverseAnalysis }) {
  const sections = [
    { key: 'adhd' as const, title: 'ADHS-Indikatoren', icon: '⚡' },
    { key: 'autism' as const, title: 'Autismus-Spektrum', icon: '🔍' },
    { key: 'hsp' as const, title: 'Hochsensibilität (HSP)', icon: '💫' },
  ];

  return (
    <AnalysisShell disclaimer={data.disclaimer} summary={data.summary}>
      {sections.map(({ key, title, icon }) => (
        <PatternSection key={key} title={`${icon} ${title}`} patterns={data[key]} />
      ))}
    </AnalysisShell>
  );
}

// --- Toxic ---
function ToxicView({ data }: { data: ToxicAnalysis }) {
  return (
    <AnalysisShell disclaimer={data.disclaimer} summary={data.summary}>
      {data.power_dynamic && (
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
          <h3 className="text-lg font-semibold mb-3">Machtdynamik</h3>
          <p className="text-gray-700 dark:text-gray-300 leading-relaxed">{data.power_dynamic}</p>
        </div>
      )}
      <PatternSection title="Erkannte Muster" patterns={data.patterns} />
    </AnalysisShell>
  );
}

// --- Attachment ---
function AttachmentView({ data }: { data: AttachmentAnalysis }) {
  return (
    <AnalysisShell disclaimer={data.disclaimer} summary={data.summary}>
      {data.dynamic && (
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
          <h3 className="text-lg font-semibold mb-3">Interaktionsdynamik</h3>
          <p className="text-gray-700 dark:text-gray-300 leading-relaxed">{data.dynamic}</p>
        </div>
      )}
      {data.participants?.map((p) => (
        <div key={p.name}>
          <div className="flex items-center gap-3 mb-4">
            <h3 className="text-lg font-semibold">{p.name}</h3>
            <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded-full text-sm font-medium">
              {p.style}
            </span>
          </div>
          <PatternSection title="" patterns={p.indicators} />
        </div>
      ))}
    </AnalysisShell>
  );
}

// --- Compatibility ---
function CompatibilityView({ data }: { data: CompatibilityAnalysis }) {
  const sections = [
    { key: 'communication_match' as const, title: 'Kommunikationsstil' },
    { key: 'humor_compatibility' as const, title: 'Humor-Kompatibilität' },
    { key: 'needs_expression' as const, title: 'Bedürfnis-Kommunikation' },
  ];

  return (
    <AnalysisShell disclaimer={data.disclaimer} summary={data.summary}>
      {data.overall_score && (
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
          <h3 className="text-lg font-semibold mb-3">Gesamteinschätzung</h3>
          <p className="text-gray-700 dark:text-gray-300 leading-relaxed">{data.overall_score}</p>
        </div>
      )}
      {sections.map(({ key, title }) => (
        <PatternSection key={key} title={title} patterns={data[key]} />
      ))}
    </AnalysisShell>
  );
}

// --- Chronicle ---
function ChronicleView({ data }: { data: EmotionalChronicle }) {
  const SENTIMENT_COLORS = {
    positive: 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300',
    neutral: 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300',
    negative: 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300',
    mixed: 'bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300',
  };

  const SENTIMENT_LABELS = {
    positive: 'Positiv',
    neutral: 'Neutral',
    negative: 'Negativ',
    mixed: 'Gemischt',
  };

  return (
    <AnalysisShell disclaimer={data.disclaimer} summary={data.summary}>
      {/* Timeline */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Emotionale Phasen</h3>
        <div className="space-y-4">
          {data.phases?.map((phase, i) => (
            <div
              key={i}
              className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800 relative"
            >
              {i < (data.phases?.length ?? 0) - 1 && (
                <div className="absolute left-8 top-full w-0.5 h-4 bg-gray-200 dark:bg-gray-700" />
              )}
              <div className="flex items-start justify-between gap-3 mb-2">
                <p className="font-medium text-sm">{phase.period}</p>
                <span className={`text-xs px-2 py-1 rounded-full font-medium ${SENTIMENT_COLORS[phase.sentiment] || SENTIMENT_COLORS.neutral}`}>
                  {SENTIMENT_LABELS[phase.sentiment] || phase.sentiment}
                </span>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">{phase.description}</p>
              {phase.key_moments?.length > 0 && (
                <div className="space-y-2">
                  {phase.key_moments.map((m, j) => (
                    <div key={j} className="text-sm bg-gray-50 dark:bg-gray-800 rounded-lg p-3 border-l-2 border-blue-400">
                      <p className="italic text-gray-700 dark:text-gray-300">&ldquo;{m.quote}&rdquo;</p>
                      <p className="text-xs text-gray-400 mt-1">{m.sender} &middot; {m.timestamp}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Turning Points */}
      <PatternSection title="Wendepunkte" patterns={data.turning_points} />
    </AnalysisShell>
  );
}

// --- Shared Components ---
function AnalysisShell({
  disclaimer,
  summary,
  children,
}: {
  disclaimer: string;
  summary: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-8">
      {disclaimer && (
        <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-xl p-4 text-sm text-amber-800 dark:text-amber-300">
          {disclaimer}
        </div>
      )}
      {summary && (
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
          <h3 className="text-lg font-semibold mb-3">Zusammenfassung</h3>
          <p className="text-gray-700 dark:text-gray-300 leading-relaxed">{summary}</p>
        </div>
      )}
      {children}
    </div>
  );
}

function PatternSection({ title, patterns }: { title: string; patterns?: AnalysisPattern[] }) {
  if (!patterns || patterns.length === 0) return null;
  return (
    <div>
      {title && <h3 className="text-lg font-semibold mb-4">{title}</h3>}
      <div className="grid gap-4">
        {patterns.map((pattern, i) => (
          <PatternCard key={i} pattern={pattern} />
        ))}
      </div>
    </div>
  );
}
