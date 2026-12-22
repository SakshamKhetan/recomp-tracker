// Shared Gemini / Vertex AI Express helper with strict origin, rate, payload, and token guardrails.

const GEMINI_MODEL = 'gemini-2.5-flash';

const LIMITS = {
  food: { perMin: 5, perDayIp: 15, perDayGlobal: 25, maxOutputTokens: 280 },
  form: { perMin: 5, perDayIp: 15, perDayGlobal: 25, maxOutputTokens: 220 }
};

const ALLOWED_ORIGIN_RE = /^https?:\/\/(localhost(:\d+)?|127\.0\.0\.1(:\d+)?|recomp-tracker[a-z0-9-]*\.vercel\.app)$/i;

// In-memory sliding window buckets (persists across warm serverless invocations)
const buckets = {
  food: { day: '', globalCount: 0, byIp: new Map() },
  form: { day: '', globalCount: 0, byIp: new Map() }
};

function currentUtcDay() {
  return new Date().toISOString().slice(0, 10);
}

function getClientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) return fwd.split(',')[0].trim();
  return req.socket?.remoteAddress || 'unknown';
}

function checkOrigin(req) {
  const origin = req.headers.origin || '';
  const referer = req.headers.referer || '';
  // Allow same-origin requests from our Vercel domain or localhost
  if (origin && !ALLOWED_ORIGIN_RE.test(origin)) return false;
  if (!origin && referer) {
    try {
      const refOrigin = new URL(referer).origin;
      if (!ALLOWED_ORIGIN_RE.test(refOrigin)) return false;
    } catch {
      return false;
    }
  }
  return true;
}

function consumeQuota(kind, req) {
  const cfg = LIMITS[kind];
  const bucket = buckets[kind];
  const day = currentUtcDay();
  if (bucket.day !== day) {
    bucket.day = day;
    bucket.globalCount = 0;
    bucket.byIp.clear();
  }

  if (bucket.globalCount >= cfg.perDayGlobal) {
    return { ok: false, status: 429, error: `Daily safety cap reached (${cfg.perDayGlobal}/${kind} calls today). Resets tomorrow.` };
  }

  const ip = getClientIp(req);
  const now = Date.now();
  const entry = bucket.byIp.get(ip) || { dayCount: 0, recentTs: [] };
  entry.recentTs = entry.recentTs.filter((t) => now - t < 60_000);

  if (entry.recentTs.length >= cfg.perMin) {
    return { ok: false, status: 429, error: `Rate limit: max ${cfg.perMin} checks per minute. Pause a moment and retry.` };
  }
  if (entry.dayCount >= cfg.perDayIp) {
    return { ok: false, status: 429, error: `Daily personal limit reached (${cfg.perDayIp} ${kind} checks/day). Resets tomorrow.` };
  }

  entry.recentTs.push(now);
  entry.dayCount += 1;
  bucket.globalCount += 1;
  bucket.byIp.set(ip, entry);

  return {
    ok: true,
    remainingToday: Math.max(0, cfg.perDayIp - entry.dayCount),
    limitToday: cfg.perDayIp
  };
}

function resolveGeminiEndpoint() {
  // Both modern Google AI Studio Auth Keys ("AQ.") and legacy keys ("AIza...")
  // use the Gemini Developer API (free tier supported, no Vertex billing required).
  return `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;
}

async function callGemini({ apiKey, parts, kind, temperature = 0.2 }) {
  const cfg = LIMITS[kind];
  const endpoint = resolveGeminiEndpoint();
  const payload = JSON.stringify({
    contents: [{ role: 'user', parts }],
    generationConfig: {
      temperature,
      maxOutputTokens: cfg.maxOutputTokens,
      responseMimeType: 'application/json',
      thinkingConfig: { thinkingBudget: 0 }
    }
  });

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 14000);

  try {
    let response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      body: payload,
      signal: controller.signal
    });

    // Fallback for AQ. key quirk where header auth occasionally returns 404
    if (response.status === 404 && apiKey.startsWith('AQ.')) {
      response = await fetch(`${endpoint}?key=${encodeURIComponent(apiKey)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        signal: controller.signal
      });
    }

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const msg = data?.error?.message || `Gemini API error (HTTP ${response.status})`;
      const err = new Error(msg);
      err.httpStatus = response.status === 400 || response.status === 401 || response.status === 403 ? 401 : 502;
      throw err;
    }

    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    return { text, model: GEMINI_MODEL };
  } finally {
    clearTimeout(timeoutId);
  }
}

function extractJsonObject(text) {
  const cleaned = String(text || '')
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim();
  const s = cleaned.indexOf('{');
  const e = cleaned.lastIndexOf('}');
  if (s === -1 || e === -1 || e <= s) throw new Error('AI response did not contain JSON');
  return JSON.parse(cleaned.slice(s, e + 1));
}

module.exports = {
  LIMITS,
  checkOrigin,
  consumeQuota,
  resolveGeminiEndpoint,
  callGemini,
  extractJsonObject
};
