# cv-builder
A tool to create CVs in a simple way.

Install dependencies, start the app, and create a production build:

```bash
npm install
npm run dev
npm run build
```

## Job match

The builder has a "Job match" toggle. The user pastes a job listing and the app asks OpenAI how well the CV fits it. The browser never holds the OpenAI key. It calls `POST /api/job-match`, a Vercel serverless function in `api/job-match.ts`.

Environment variables for that function:

| Variable | Required | Default |
| --- | --- | --- |
| `OPENAI_API_KEY` | yes | none |
| `OPENAI_MODEL` | no | `gpt-4o-mini` |

Run it locally with the Vercel CLI, which serves the app and the function together. Put the key in `.env.local`, which git ignores:

```bash
echo 'OPENAI_API_KEY=sk-...' > .env.local
npx vercel dev
```

`npm run dev` alone serves no `/api` route, so the Check button shows an error there.

Before publishing:

- Set a monthly spend limit for the key in the OpenAI dashboard. The per-IP limit in the function is in memory and per instance, so it slows casual abuse and does not cap cost.
- Set `OPENAI_API_KEY` in the Vercel project settings.
