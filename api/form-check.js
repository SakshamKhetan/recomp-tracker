// Vercel Serverless Function: /api/form-check
// Analyzes 1–3 camera frames of a rep using Gemini 2.5 Flash Vision
// and returns concise, actionable posture/form coaching + a spoken cue.

const GEMINI_MODEL = 'gemini-2.5-flash';

function extractJson(text) {
  const cleaned = String(text || '').trim().replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();
  const s = cleaned.indexOf('{');
  const e = cleaned.lastIndexOf('}');
  if (s === -1 || e === -1 || e <= s) throw new Error('Invalid AI response');
  return JSON.parse(cleaned.slice(s, e + 1));
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const apiKey = (process.env.GEMINI_API_KEY || req.headers['x-gemini-key'] || '').trim();
  if (!apiKey) {
    return res.status(400).json({
      error: 'Add your Gemini API key in Plan → Gemini AI Setup (or Vercel env GEMINI_API_KEY) to use AI Form Coach.',
      code: 'NO_API_KEY'
    });
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const exerciseName = String(body.exerciseName || 'Exercise').trim();
  const targetCue = String(body.cue || '').trim();
  const frames = Array.isArray(body.frames) ? body.frames.slice(0, 3) : [];

  if (!frames.length) {
    return res.status(400).json({ error: 'No camera frames provided.' });
  }

  const prompt = [
    `You are an expert certified strength coach & physical therapist giving real-time gym form feedback to a beginner.`,
    `Exercise: ${exerciseName}`,
    targetCue ? `Target technique cue: ${targetCue}` : '',
    `Health context: desk worker (watch for rounded shoulders / anterior pelvic tilt) and mild plantar fasciitis (watch for heels lifting or foot collapse on standing moves).`,
    `Analyze the attached ${frames.length} sequential frame(s) captured across a rep.`,
    `If the person is not clearly visible or mid-setup, say so kindly and briefly tell them how to angle the camera.`,
    `Return STRICT JSON ONLY:`,
    `{`,
    `  "verdict": "good" | "tweak" | "fix" | "reposition",`,
    `  "spokenCue": "1 short, encouraging spoken coaching sentence under 20 words for AirPods audio",`,
    `  "goodPoints": ["1-2 short things looking solid"],`,
    `  "fixes": ["1-2 specific, actionable posture/angle/tempo adjustments"]`,
    `}`
  ].filter(Boolean).join('\n');

  const parts = [{ text: prompt }];
  frames.forEach((b64) => {
    parts.push({
      inline_data: {
        mime_type: 'image/jpeg',
        data: String(b64)
      }
    });
  });

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts }],
        generationConfig: {
          temperature: 0.25,
          responseMimeType: 'application/json'
        }
      })
    });

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status === 400 || response.status === 403 ? 401 : 502).json({
        error: data?.error?.message || `Gemini API error (HTTP ${response.status})`
      });
    }

    const parsed = extractJson(data?.candidates?.[0]?.content?.parts?.[0]?.text || '');
    return res.status(200).json({
      ok: true,
      feedback: {
        verdict: ['good', 'tweak', 'fix', 'reposition'].includes(parsed.verdict) ? parsed.verdict : 'tweak',
        spokenCue: String(parsed.spokenCue || 'Keep movements controlled and smooth.'),
        goodPoints: Array.isArray(parsed.goodPoints) ? parsed.goodPoints.slice(0, 3) : [],
        fixes: Array.isArray(parsed.fixes) ? parsed.fixes.slice(0, 3) : []
      }
    });
  } catch (err) {
    return res.status(502).json({ error: err.message || 'Could not analyze posture frames.' });
  }
};
