import { QuantitativeMetrics, AnalysisModuleKey } from '@/types';
import { buildNeurodiversePrompt, selectChatExcerpts } from './prompts/neurodiverse';
import { buildToxicPrompt } from './prompts/toxic';
import { buildAttachmentPrompt } from './prompts/attachment';
import { buildCompatibilityPrompt } from './prompts/compatibility';
import { buildChroniclePrompt } from './prompts/chronicle';

interface AnalyzeParams {
  metrics: QuantitativeMetrics;
  messages: { timestamp: Date; sender: string; message: string; type: string }[];
  module: AnalysisModuleKey;
}

const PROMPT_BUILDERS: Record<AnalysisModuleKey, (metrics: QuantitativeMetrics, excerpts: string) => string> = {
  neurodiverse: buildNeurodiversePrompt,
  toxic: buildToxicPrompt,
  attachment: buildAttachmentPrompt,
  compatibility: buildCompatibilityPrompt,
  chronicle: buildChroniclePrompt,
};

export async function analyzeModule(params: AnalyzeParams): Promise<unknown> {
  const excerpts = selectChatExcerpts(params.messages);
  const buildPrompt = PROMPT_BUILDERS[params.module];
  const prompt = buildPrompt(params.metrics, excerpts);

  const response = await fetch('/api/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Analysis failed: ${error}`);
  }

  return response.json();
}
