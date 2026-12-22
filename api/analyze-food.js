// Vercel Serverless Function: /api/analyze-food
// Uses Gemini 2.5 Flash to estimate macros from natural-language food descriptions,
// plated Indian/home-cooked meal photos, or packaged Nutrition Facts labels (e.g., roti brands).

const GEMINI_MODEL = 'gemini-2.5-flash';

function extractJsonObject(text) {
  const cleaned = String(text || '').trim().replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) {
    throw new Error('AI response did not contain JSON');
  }
  return JSON.parse(cleaned.slice(start, end + 1));
}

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

  const apiKey = (process.env.GEMINI_API_KEY || req.headers['x-gemini-key'] || '').trim();
  if (!apiKey) {
    return res.status(400).json({
      error: 'Gemini API key not configured yet. Add GEMINI_API_KEY in Vercel or paste your key in Plan → AI Food Scanner.',
      code: 'NO_API_KEY'
    });
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const text = String(body.text || '').trim();
  const imageBase64 = String(body.imageBase64 || '').trim();
  const mimeType = String(body.mimeType || 'image/jpeg').trim();

  if (!text && !imageBase64) {
    return res.status(400).json({ error: 'Provide a food description or a photo.' });
  }
  if (imageBase64.length > 4_000_000) {
    return res.status(413).json({ error: 'Image too large. Please try a closer/smaller photo.' });
  }

  const systemPrompt = [
    'You are an expert Indian & general sports nutritionist helping a 28yo male on body recomposition.',
    'Analyze the user input (text description, food photo, OR packaged Nutrition Facts label photo).',
    'Rules:',
    '1. If the photo is a Nutrition Facts / packaged food label (e.g., a roti/chapati pack, paneer pack, protein bar), extract the EXACT brand/product name and macros for 1 standard serving (e.g., "1 roti", "100g", or whatever serving the user asked for in their note). Set detectedType="label".',
    '2. If the photo is a cooked meal/plate/bowl (e.g., paneer bhurji, dal chawal, chicken tikka), visually estimate the portion (respecting any user portion note like "1 cup", "2 rotis", "1 katori") including realistic Indian home-cooking oil/ghee. Set detectedType="meal".',
    '3. If text only, use realistic standard measurements (1 Indian katori ≈ 150ml, 1 cup ≈ 240ml, 1 medium phulka ≈ 35g flour, homemade Indian dishes include ~1 tsp oil unless specified). Set detectedType="text".',
    '4. Return STRICT JSON ONLY matching this exact schema:',
    '{',
    '  "name": "Short clean meal/brand label (e.g., Haldiram Whole Wheat Roti (1) or Paneer Bhurji (1 cup))",',
    '  "calories": 250,',
    '  "protein": 18,',
    '  "carbs": 12,',
    '  "fats": 14,',
    '  "servingNote": "Concise 1-sentence breakdown of serving size & assumptions",',
    '  "detectedType": "label" | "meal" | "text",',
    '  "confidence": "high" | "medium" | "low"',
    '}'
  ].join('\n');

  const parts = [{ text: systemPrompt }];
  if (text) {
    parts.push({ text: `User food / portion note: ${text}` });
  } else {
    parts.push({ text: 'Analyze this food or nutrition label photo and return the JSON estimate.' });
  }
  if (imageBase64) {
    parts.push({
      inline_data: {
        mime_type: mimeType,
        data: imageBase64
      }
    });
  }

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts }],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json'
        }
      })
    });

    const data = await response.json();
    if (!response.ok) {
      const msg = data?.error?.message || `Gemini API error (HTTP ${response.status})`;
      return res.status(response.status === 400 || response.status === 403 ? 401 : 502).json({ error: msg });
    }

    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const parsed = extractJsonObject(rawText);
    const estimate = sanitizeEstimate(parsed);

    return res.status(200).json({ ok: true, model: GEMINI_MODEL, estimate });
  } catch (err) {
    return res.status(502).json({ error: err.message || 'Failed to analyze food with Gemini.' });
  }
};

module.exports._test = { extractJsonObject, sanitizeEstimate };
