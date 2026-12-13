import {
  MAX_BODY_BYTES,
  RESULT_JSON_SCHEMA,
  buildMessages,
  createRateLimiter,
  parseRequest,
  parseResult,
} from './_lib/jobMatchCore.ts'

const OPENAI_URL = 'https://api.openai.com/v1/chat/completions'
const DEFAULT_MODEL = 'gpt-4o-mini'
const OPENAI_TIMEOUT_MS = 40_000
const RATE_LIMIT = 8
const RATE_WINDOW_MS = 10 * 60 * 1000

const allow = createRateLimiter(RATE_LIMIT, RATE_WINDOW_MS)

function json(
  body: unknown,
  status: number,
  headers?: Record<string, string>,
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json',
      'cache-control': 'no-store',
      ...headers,
    },
  })
}

function clientKey(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')
  return forwarded?.split(',')[0]?.trim() || 'unknown'
}

async function readBody(request: Request): Promise<unknown> {
  const text = await request.text()
  if (text.length > MAX_BODY_BYTES) return undefined
  try {
    return JSON.parse(text)
  } catch {
    return undefined
  }
}

async function askModel(apiKey: string, cv: string, listing: string) {
  const response = await fetch(OPENAI_URL, {
    method: 'POST',
    signal: AbortSignal.timeout(OPENAI_TIMEOUT_MS),
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || DEFAULT_MODEL,
      temperature: 0.2,
      max_completion_tokens: 1200,
      messages: buildMessages({ cv, listing }),
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: 'job_match',
          strict: true,
          schema: RESULT_JSON_SCHEMA,
        },
      },
    }),
  })
  if (!response.ok) {
    throw new Error(`OpenAI responded ${response.status}`)
  }
  const data: unknown = await response.json()
  const content = (
    data as { choices?: { message?: { content?: unknown } }[] }
  ).choices?.[0]?.message?.content
  if (typeof content !== 'string') throw new Error('No model content')
  return JSON.parse(content) as unknown
}

export async function POST(request: Request): Promise<Response> {
  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey) return json({ error: 'The service is not configured.' }, 503)

  if (!allow(clientKey(request), Date.now())) {
    return json({ error: 'Too many checks. Try again in a few minutes.' }, 429)
  }

  const parsed = parseRequest(await readBody(request))
  if (!parsed.ok) return json({ error: parsed.error }, 400)

  try {
    const raw = await askModel(apiKey, parsed.value.cv, parsed.value.listing)
    const result = parseResult(raw)
    if (!result.ok) return json({ error: 'The check failed. Try again.' }, 502)
    return json(result.value, 200)
  } catch (error: unknown) {
    // The CV and listing are never logged.
    console.error('Job match failed', {
      message: error instanceof Error ? error.message : 'unknown',
    })
    return json({ error: 'The check failed. Try again.' }, 502)
  }
}

export function GET(): Response {
  return json({ error: 'Method not allowed.' }, 405, { allow: 'POST' })
}
