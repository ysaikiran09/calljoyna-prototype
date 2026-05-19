# CallJoyna — Call Intelligence Prototype

> Built as a working demo for the Insurance Sales Lab Senior Developer assessment.
> Replicates the core CallJoyna product: real-time transcription, AI scoring, and coaching feedback.

**Stack:** React 18 · TypeScript · Apollo GraphQL · Node.js · OpenAI GPT-4o

---

## What it does

- **Dashboard** — team leaderboard, score trend chart, skill gap analysis, improvement areas
- **Call Detail** — per-category scorecard, AI summary, specific coaching tips, full transcript
- **Live Call** — real-time transcript stream, end-to-analyze flow with AI scoring
- **Light / Dark mode** — persisted per session

---

## Setup (~2 minutes, no Docker or database required)

### 1. Backend

```bash
cd backend
npm install
```

Optionally add your OpenAI key to `backend/.env`:

```
OPENAI_API_KEY=sk-your-real-key
```

Without a key the app runs in **mock mode** — AI responses are simulated and everything still looks fully functional.

```bash
npm run dev
```

Backend starts at **http://localhost:4000/graphql**
Nine realistic seed calls load automatically on startup.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

App opens at **http://localhost:5173**

---

## Demo flow

1. **Dashboard** → team avg 70, leaderboard (Sarah 90 → James 38), trend chart, improvement areas
2. **James's call (score 38)** → poor greeting, no close attempt, specific AI coaching tip
3. **Sarah's call (score 95)** → perfect needs discovery, same-day policy bind
4. **New Call** → fill names → Join → watch transcript stream → End & Analyze → scored result

---

## Architecture

| Layer | Tech | Location |
|---|---|---|
| Frontend | React 18 + TypeScript + Tailwind | `frontend/src/` |
| State / data | Apollo Client (cache-and-network) | `frontend/src/apollo/client.ts` |
| API | Apollo Server 4 + GraphQL | `backend/src/schema/`, `backend/src/resolvers/` |
| Storage | In-memory Map (seeds on startup) | `backend/src/db/` |
| AI | OpenAI GPT-4o with mock fallback | `backend/src/services/aiService.ts` |
| Real-time | Simulated transcript stream via setTimeout | `frontend/src/pages/ActiveCall.tsx` |

---

## Adding a real OpenAI key

1. Edit `backend/.env` → set `OPENAI_API_KEY=sk-your-real-key`
2. Restart backend (`npm run dev`)
3. Mock mode auto-disables — live GPT-4o analysis runs when you end a call
