'use client';

import { useCallback, useState } from 'react';
import JSZip from 'jszip';
import { parseWhatsAppChat } from '@/lib/parser';
import { computeMetrics } from '@/lib/metrics';
import { useStore } from '@/lib/store';
import { useRouter } from 'next/navigation';

async function extractTxtFromZip(file: File): Promise<{ name: string; content: string }> {
  const zip = await JSZip.loadAsync(file);
  const txtFile = Object.values(zip.files).find(
    (f) => !f.dir && f.name.endsWith('.txt')
  );
  if (!txtFile) {
    throw new Error('Keine .txt Datei im ZIP gefunden');
  }
  const content = await txtFile.async('string');
  // Derive chat name from zip filename: "WhatsApp Chat - PetHub.zip" → "PetHub"
  const chatName = file.name
    .replace(/\.zip$/i, '')
    .replace(/^WhatsApp Chat\s*-\s*/i, '')
    .trim();
  return { name: chatName || txtFile.name, content };
}

export default function FileUpload() {
  const [isDragOver, setIsDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const { setParsedChat, setMetrics } = useStore();
  const router = useRouter();

  const processContent = useCallback(
    async (content: string, label?: string) => {
      const parsed = parseWhatsAppChat(content);
      if (label) parsed.label = label;

      if (parsed.messages.length === 0) {
        throw new Error(
          'Keine Nachrichten erkannt. Ist das eine WhatsApp-Export-Datei?'
        );
      }

      if (parsed.participants.length === 0) {
        throw new Error('Keine Teilnehmer erkannt.');
      }

      const metrics = computeMetrics(parsed);

      // Auto-save current analysis before overwriting
      const state = useStore.getState();
      if (state.parsedChat && state.metrics && !state.currentAnalysisId) {
        state.saveCurrentAnalysis();
      }

      setParsedChat(parsed);
      setMetrics(metrics);
      router.push('/dashboard');
    },
    [setParsedChat, setMetrics, router]
  );

  const processFile = useCallback(
    async (file: File) => {
      setError(null);
      setIsProcessing(true);

      try {
        if (file.name.endsWith('.zip')) {
          const { name, content } = await extractTxtFromZip(file);
          await processContent(content, name);
        } else if (file.name.endsWith('.txt')) {
          const content = await file.text();
          const label = file.name.replace(/\.txt$/i, '').replace(/^WhatsApp Chat\s*-\s*/i, '').replace(/_chat$/i, '').trim();
          await processContent(content, label || undefined);
        } else {
          throw new Error('Bitte eine .txt oder .zip Datei hochladen (WhatsApp Export)');
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Fehler beim Verarbeiten');
      } finally {
        setIsProcessing(false);
      }
    },
    [processContent]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  return (
    <div className="w-full">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDrop}
        className={`
          border-2 border-dashed rounded-xl p-8 text-center cursor-pointer
          transition-all duration-200
          ${
            isDragOver
              ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/30'
              : 'border-gray-300 dark:border-gray-700 hover:border-gray-400 dark:hover:border-gray-600'
          }
          ${isProcessing ? 'opacity-50 pointer-events-none' : ''}
        `}
        onClick={() => document.getElementById('file-input')?.click()}
      >
        <input
          id="file-input"
          type="file"
          accept=".txt,.zip"
          onChange={handleFileSelect}
          className="hidden"
        />

        <div className="space-y-2">
          <p className="font-medium text-gray-900 dark:text-gray-100">
            {isProcessing
              ? 'Wird verarbeitet...'
              : '.txt oder .zip hierher ziehen oder klicken'}
          </p>
          <p className="text-xs text-gray-400 dark:text-gray-500">
            WhatsApp Chat exportieren: Chat auswählen &rarr; Auf Titelleiste tippen &rarr; Chat exportieren &rarr; Ohne Medien wählen
          </p>
        </div>
      </div>

      {error && (
        <div className="mt-3 p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-400 text-sm">
          {error}
        </div>
      )}
    </div>
  );
}
