@AGENTS.md

# DuoBrainy Chat Analyzer

WhatsApp chat analysis app using Claude AI to identify psychological and communication patterns. Built with Next.js 16, React 19, TypeScript, Tailwind CSS 4, and Zustand 5.

## Quick Reference

```bash
npm run dev      # Start dev server
npm run build    # Production build
npm run lint     # ESLint (flat config)
npm run start    # Start production server
```

No test framework is configured. Validate changes with `npm run build` and `npm run lint`.

## Architecture Overview

```
File Upload → parser.ts → Zustand store → Dashboard
                              ↓
                        metrics.ts (local computation)
                              ↓
                        analyzer.ts → prompt builders → /api/analyze → Claude API
                              ↓
                        AnalysisView renders results
```

**Data flow:**
1. User uploads `.txt` or `.zip` WhatsApp export
2. `lib/parser.ts` parses into `ParsedChat` (supports 5+ date formats)
3. `lib/metrics.ts` computes quantitative stats locally
4. On-demand: `lib/analyzer.ts` sends excerpts to Claude via `/api/analyze` API route
5. Results stored in Zustand, persisted to localStorage

## Project Structure

```
app/
  layout.tsx          # Root layout (German locale, dark mode script, ChatSidebar)
  page.tsx            # Home — file upload landing page
  dashboard/page.tsx  # Main dashboard with tabbed analysis modules
  api/analyze/route.ts # POST endpoint — calls Claude claude-sonnet-4-20250514
  globals.css         # Tailwind imports + CSS custom properties for theming

components/
  FileUpload.tsx      # Drag-and-drop file input, handles .txt and .zip
  AnalysisView.tsx    # Renders analysis results by module type (large file with sub-components)
  ChatSidebar.tsx     # Right sidebar — saved analyses, navigation, theme toggle
  MetricsDashboard.tsx # Quantitative stats cards and charts
  PatternCard.tsx     # Reusable card for analysis patterns with confidence badges
  SavedAnalysesList.tsx # Legacy list component (sidebar now handles this)
  ThemeToggle.tsx     # Dark/light mode toggle
  charts/
    ActivityHeatmap.tsx   # 7×24 heatmap grid (custom, no chart lib)
    ResponseTimeChart.tsx # Recharts bar chart

lib/
  parser.ts           # WhatsApp export parser (multi-format regex)
  metrics.ts          # Quantitative metrics computation
  analyzer.ts         # Analysis orchestrator — routes to prompt builders
  storage.ts          # localStorage persistence (UUID-based entries)
  store.ts            # Zustand global store
  prompts/
    neurodiverse.ts   # ADHD/Autism/HSP analysis + selectChatExcerpts() helper
    toxic.ts          # Gaslighting, DARVO, stonewalling detection
    attachment.ts     # Bowlby/Bartholomew attachment styles
    compatibility.ts  # Communication match and humor analysis
    chronicle.ts      # Emotional timeline and turning points

types/
  index.ts            # All TypeScript types and the AnalysisModuleKey constant

docs/                 # Developer session journals
public/               # Logos (logo-dark.png, logo-light.png) and default Next.js assets
```

## Key Conventions

### Language & Localization
- **All UI text is in German** — hardcoded, no i18n library
- Date/number formatting uses `de-DE` locale
- Claude prompts instruct the AI to respond in German

### State Management
- **Zustand store** (`lib/store.ts`) is the single source of truth
- Components access store directly via `useStore` hook — no prop drilling
- **localStorage** (`lib/storage.ts`) for persistence with UUID-based entries
- `setParsedChat()` clears `currentAnalysisId` when a new file is uploaded
- `saveCurrentAnalysis()` persists the full state snapshot

### Component Patterns
- Server components by default; `'use client'` only where hooks/interactivity are needed
- `dashboard/page.tsx` and all components under `components/` are client components
- Default exports for page/component files, named exports for utility functions
- Tailwind CSS classes inline — no separate CSS modules

### Analysis Modules
Five modules defined by `AnalysisModuleKey` in `types/index.ts`:
- `neurodiverse` — ADHD, Autism, HSP patterns
- `toxic` — Gaslighting, DARVO, stonewalling, love bombing, passive aggression
- `attachment` — Attachment style per participant
- `compatibility` — Communication match, humor, emotional needs
- `chronicle` — Emotional phases and turning points timeline

Each module has a prompt builder in `lib/prompts/` that:
- Receives quantitative metrics summary + chat excerpts
- Instructs Claude to return structured JSON with confidence levels and evidence quotes
- Includes a disclaimer instruction (non-diagnostic)

### Chat Excerpt Selection
`selectChatExcerpts()` in `lib/prompts/neurodiverse.ts` (used by all modules) intelligently samples:
- Beginning, middle, and end of conversation
- Message bursts (6+ messages in 5 min from one person)
- Long messages (>500 chars, potential info-dumps)
- Late-night messages (0–5 AM)
- Stays within ~8000 token budget

### API Route
`app/api/analyze/route.ts` calls Claude with model `claude-sonnet-4-20250514`. It:
- Receives a prompt string as JSON
- Sanitizes LLM JSON output (strips control chars, fixes trailing commas)
- Returns parsed analysis result

### Theming
- CSS custom properties in `globals.css` for `--background` and `--foreground`
- Dark mode via `.dark` class on `<html>` element
- `ThemeToggle` reads localStorage key `'theme'` with system preference fallback
- Logos swap: `logo-dark.png` (for light mode) / `logo-light.png` (for dark mode)

## Dependencies

| Package | Purpose |
|---------|---------|
| `next` 16.2.0 | Framework |
| `react` / `react-dom` 19.2.4 | UI |
| `@anthropic-ai/sdk` ^0.80.0 | Claude API client |
| `zustand` ^5.0.12 | State management |
| `recharts` ^3.8.0 | Bar charts |
| `jszip` ^3.10.1 | ZIP file extraction |
| `next-themes` ^0.4.6 | Installed but not actively used (custom implementation) |
| `tailwindcss` ^4 | Styling |
| `typescript` ^5 | Type safety |

## Environment Variables

The app requires `ANTHROPIC_API_KEY` to be set for the Claude API calls in the analyze route. This is accessed server-side only via the Anthropic SDK's default env var handling.

## Important Notes

- **Privacy-focused:** Chat parsing and metrics happen client-side. Only selected excerpts are sent to the API.
- **No test suite:** Validate with `npm run build && npm run lint`.
- **Path aliases:** `@/*` maps to project root (configured in `tsconfig.json`).
- **TypeScript strict mode** is enabled.
- **ESLint flat config** (`eslint.config.mjs`) with Next.js core-web-vitals and TypeScript rules.
