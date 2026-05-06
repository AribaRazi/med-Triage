# MedTriage AI Workspace

## Overview

Full-stack clinical triage assistant with multimodal symptom analysis (voice, text, image) powered by OpenAI GPT-4o and Whisper. Built for hackathon demo.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM (provisioned but minimal schema — triage data not persisted)
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (ESM bundle)
- **AI**: OpenAI GPT-4o (triage + vision), gpt-4o-mini-transcribe (Whisper), via Replit AI Integrations

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/          # Express API server — triage, transcribe, vision routes
│   └── medtriage-web/       # React + Vite frontend — patient portal & physician dashboard
├── lib/
│   ├── api-spec/            # OpenAPI spec + Orval codegen config
│   ├── api-client-react/    # Generated React Query hooks
│   ├── api-zod/             # Generated Zod schemas
│   ├── integrations-openai-ai-server/  # OpenAI SDK wrapper (server)
│   ├── integrations-openai-ai-react/   # OpenAI React hooks (audio etc)
│   └── db/                  # Drizzle ORM schema + DB connection
```

## Key Features

- **Patient Portal**: Type symptoms, record voice (transcribed via Whisper), upload clinical photos (analysed by GPT-4o vision)
- **RAG-based triage**: Keyword-matched clinical guidelines injected into the LLM prompt (in-memory)
- **Structured triage report**: Chief complaint, red flags, severity (1-10), differential diagnoses with confidence, investigations
- **Physician Dashboard**: Patient queue (5 mock patients), selectable with mock triage reports, action buttons

## API Routes

- `GET /api/healthz` — health check
- `POST /api/triage` — full multimodal triage (text + audio_base64 + image_base64)
- `POST /api/triage/transcribe` — audio transcription via Whisper
- `POST /api/triage/vision` — clinical image analysis via GPT-4o
- `GET /api/triage/patients` — patient queue

## Environment Variables

- `AI_INTEGRATIONS_OPENAI_BASE_URL` — auto-set by Replit AI Integrations
- `AI_INTEGRATIONS_OPENAI_API_KEY` — auto-set by Replit AI Integrations
- `SESSION_SECRET` — available for session management (not currently used)

## Running

- API server: `pnpm --filter @workspace/api-server run dev`
- Frontend: `pnpm --filter @workspace/medtriage-web run dev`
- Codegen: `pnpm --filter @workspace/api-spec run codegen`
