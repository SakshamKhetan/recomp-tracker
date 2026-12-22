// Vercel Serverless Function: /api/form-check
// Analyzes 1–3 compressed camera frames using Gemini 2.5 Flash with strict rate, size, and token caps.

const { checkOrigin, consumeQuota, callGemini, extractJsonObject } = require('./_gemini');

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!checkOrigin(req)) return res.status(403).json({ error: 'Origin not allowed' });

  const apiKey = (process.env.GEMINI_API_KEY || req.headers['x-gemini-key'] || '').trim();
  if (!apiKey) {
    return res.status(400).json({
      error: 'Add your Gemini API key in Plan → Gemini AI Setup (or Vercel env GEMINI_API_KEY) to use AI Form Coach.',
      code: 'NO_API_KEY'
    });
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const exerciseName = String(body.exerciseName || 'Exercise').trim().slice(0, 100);
  const targetCue = String(body.cue || '').trim().slice(0, 220);
  const frames = Array.isArray(body.frames) ? body.frames.slice(0, 3) : [];

  if (!frames.length) return res.status(400).json({ error: 'No camera frames provided.' });
  const totalBytes = frames.reduce((acc, f) => acc + String(f || '').length, 0);
  if (totalBytes > 450_000) {
    return res.status(413).json({ error: 'Frame payload exceeds strict 450KB safety cap.' });
  }

  const quota = consumeQuota('form', req);
  if (!quota.ok) {
    return res.status(quota.status).json({ error: quota.error, code: 'RATE_LIMIT' });
  }

  const prompt = [
    'You are a certified strength coach & PT giving concise real-time gym form feedback to a beginner.',
    `Exercise: ${exerciseName}`,
    targetCue ? `Target cue: ${targetCue}` : '',
    'Context: desk worker (watch rounded shoulders/pelvic tilt) & mild plantar fasciitis (watch heel lift/foot collapse).',
    `Analyze the ${frames.length} sequential frame(s). If user is not clearly visible, set verdict="reposition".`,
    'Return STRICT JSON ONLY: {"verdict":"good"|"tweak"|"fix"|"reposition","spokenCue":"short cue <20 words","goodPoints":["1-2 short points"],"fixes":["1-2 actionable fixes"]}'
  ].filter(Boolean).join('\n');

  const parts = [{ text: prompt }];
  frames.forEach((b64) => parts.push({ inline_data: { mime_type: 'image/jpeg', data: String(b64) } }));

  try {
    const { text: rawText } = await callGemini({ apiKey, parts, kind: 'form', temperature: 0.25 });
    const parsed = extractJsonObject(rawText);
    return res.status(200).json({
      ok: true,
      feedback: {
        verdict: ['good', 'tweak', 'fix', 'reposition'].includes(parsed.verdict) ? parsed.verdict : 'tweak',
        spokenCue: String(parsed.spokenCue || 'Keep movements controlled and smooth.'),
        goodPoints: Array.isArray(parsed.goodPoints) ? parsed.goodPoints.slice(0, 2) : [],
        fixes: Array.isArray(parsed.fixes) ? parsed.fixes.slice(0, 2) : []
      },
      quota: { remainingToday: quota.remainingToday, limitToday: quota.limitToday }
    });
  } catch (err) {
    return res.status(err.httpStatus || 502).json({ error: err.message || 'Could not analyze posture frames.' });
  }
};
