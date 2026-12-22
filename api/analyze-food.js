// Vercel Serverless Function: /api/analyze-food
// Uses Gemini 2.5 Flash (Vertex AI Express or AI Studio) with strict rate, size, and token caps.

const { checkOrigin, consumeQuota, callGemini, extractJsonObject } = require('./_gemini');

function sanitizeEstimate(raw) {
  const num = (v) => {
    const n = Number(v);
    return Number.isFinite(n) && n >= 0 ? Math.round(n) : 0;
  };
  return {
    name: String(raw.name || 'Estimated Meal').slice(0, 80),
    calories: num(raw.calories),
    protein: num(raw.protein),
    carbs: num(raw.carbs),
    fats: num(raw.fats),
    servingNote: String(raw.servingNote || '').slice(0, 180),
    detectedType: ['label', 'meal', 'text'].includes(raw.detectedType) ? raw.detectedType : 'text',
    confidence: ['high', 'medium', 'low'].includes(raw.confidence) ? raw.confidence : 'medium'
  };
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  if (!checkOrigin(req)) {
    return res.status(403).json({ error: 'Origin not allowed' });
  }

  const apiKey = (process.env.GEMINI_API_KEY || req.headers['x-gemini-key'] || '').trim();
  if (!apiKey) {
    return res.status(400).json({
      error: 'Gemini API key not configured yet. Add GEMINI_API_KEY in Vercel or paste your key in Plan → AI Food Scanner.',
      code: 'NO_API_KEY'
    });
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const text = String(body.text || '').trim().slice(0, 300);
  const imageBase64 = String(body.imageBase64 || '').trim();
  const mimeType = String(body.mimeType || 'image/jpeg').trim();

  if (!text && !imageBase64) {
    return res.status(400).json({ error: 'Provide a food description or a photo.' });
  }
  if (imageBase64.length > 600_000) {
    return res.status(413).json({ error: 'Photo exceeds strict size cap (600KB). Please retake closer or lower res.' });
  }

  const quota = consumeQuota('food', req);
  if (!quota.ok) {
    return res.status(quota.status).json({ error: quota.error, code: 'RATE_LIMIT' });
  }

  const systemPrompt = [
    'You are an expert Indian & sports nutritionist helping a 28yo male on body recomposition.',
    'Analyze the user input (text, cooked food photo, OR packaged Nutrition Facts label photo).',
    '1. If a Nutrition Facts label (e.g., roti/chapati pack), extract exact brand/product name and macros for 1 standard serving (or requested serving). Set detectedType="label".',
    '2. If a cooked meal/bowl photo (e.g., paneer bhurji), estimate portion (honoring any note like "1 cup", "2 rotis") including realistic home oil/ghee. Set detectedType="meal".',
    '3. If text only, use standard measurements (1 katori≈150ml, 1 cup≈240ml, 1 medium phulka≈35g flour). Set detectedType="text".',
    'Return STRICT JSON ONLY: {"name":string,"calories":int,"protein":int,"carbs":int,"fats":int,"servingNote":string,"detectedType":"label"|"meal"|"text","confidence":"high"|"medium"|"low"}'
  ].join('\n');

  const parts = [{ text: systemPrompt }];
  parts.push({ text: text ? `User food / portion note: ${text}` : 'Analyze this photo and return the JSON macro estimate.' });
  if (imageBase64) {
    parts.push({ inline_data: { mime_type: mimeType, data: imageBase64 } });
  }

  try {
    const { text: rawText, model } = await callGemini({ apiKey, parts, kind: 'food', temperature: 0.2 });
    const estimate = sanitizeEstimate(extractJsonObject(rawText));
    return res.status(200).json({
      ok: true,
      model,
      estimate,
      quota: { remainingToday: quota.remainingToday, limitToday: quota.limitToday }
    });
  } catch (err) {
    return res.status(err.httpStatus || 502).json({ error: err.message || 'Failed to analyze food with Gemini.' });
  }
};

module.exports._test = { sanitizeEstimate };
