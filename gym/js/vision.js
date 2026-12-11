/* ===========================================================================
   vision.js — estimate a meal's calories from a photo.

   This is the one feature in the app that cannot work on its own. It calls
   the Claude API from the browser, which means a key has to live somewhere.
   With no server there is nowhere to hide one, so the key is the user's own,
   pasted in Settings and kept in their own private document. What that costs
   them and what it exposes is spelled out on that screen rather than buried.

   Raw fetch rather than the Anthropic SDK: this app is a set of plain script
   tags with no bundler and no npm, and one non-streaming request does not
   justify making that untrue.

   A photo estimate is a guess. Every number comes back editable, and the
   screen says so — a weighed portion beats this every time.
   =========================================================================== */
window.FIT = window.FIT || {};
FIT.VISION = (() => {
  'use strict';
  const S = FIT.STORE;

  const ENDPOINT = 'https://api.anthropic.com/v1/messages';
  const API_VERSION = '2026-10-21';

  /* Opus is the default because it reads a plate best. Haiku is there for
     anyone who would rather spend a tenth as much per photo. */
  const MODELS = [
    { id: 'claude-opus-5-5', label: 'Most accurate (Opus 5.5)', note: 'roughly 1–2 cents a photo' },
    { id: 'claude-haiku-5-5', label: 'Cheapest (Haiku 5.5)', note: 'a fraction of a cent, less exact' }
  ];
  const DEFAULT_MODEL = 'claude-opus-5-5';

  const key = () => (S.me().profile || {}).anthropicKey || '';
  const configured = () => !!key();
  const model = () => (S.me().profile || {}).visionModel || DEFAULT_MODEL;

  /* =======================================================================
     Shrink the photo before it goes anywhere.
     A phone photo is 3-4 MB; the model does not read it any better than a
     1024px one, and the smaller image is faster and cheaper.
     ======================================================================= */
  function shrink(file, maxSide) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(url);
        const side = maxSide || 1024;
        let w = img.width, h = img.height;
        if (w > side || h > side) {
          const r = Math.min(side / w, side / h);
          w = Math.round(w * r); h = Math.round(h * r);
        }
        const cv = document.createElement('canvas');
        cv.width = w; cv.height = h;
        cv.getContext('2d').drawImage(img, 0, 0, w, h);
        const dataUrl = cv.toDataURL('image/jpeg', 0.8);
        resolve({ b64: dataUrl.slice(dataUrl.indexOf(',') + 1), dataUrl, w, h });
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('That file could not be read as an image.')); };
      img.src = url;
    });
  }

  const SCHEMA = {
    type: 'object',
    properties: {
      recognised: { type: 'boolean' },
      note: { type: 'string' },
      items: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            portion: { type: 'string' },
            grams: { type: 'number' },
            kcal: { type: 'number' },
            protein_g: { type: 'number' },
            carbs_g: { type: 'number' },
            fat_g: { type: 'number' },
            confidence: { type: 'string', enum: ['high', 'medium', 'low'] }
          },
          required: ['name', 'portion', 'grams', 'kcal', 'protein_g', 'carbs_g', 'fat_g', 'confidence'],
          additionalProperties: false
        }
      }
    },
    required: ['recognised', 'note', 'items'],
    additionalProperties: false
  };

  const PROMPT =
    'Estimate what is on this plate for a food diary.\n\n' +
    'For each distinct food give: a short name, the portion as a person would say it ' +
    '("about 1 cup", "2 slices", "a palm-sized piece"), your estimate of its weight in grams, ' +
    'and its calories, protein, carbohydrate and fat.\n\n' +
    'Judge portion size from whatever is in frame for scale — the plate, cutlery, a hand, a can. ' +
    'Say so in `note` when there is nothing to judge scale by, because that is the biggest source ' +
    'of error in an estimate like this.\n\n' +
    'Mark confidence "low" for anything whose preparation you cannot see — how much oil or butter ' +
    'is in it, whether it is fried or baked, what dressing is on it. Those invisible things move ' +
    'the calories more than the portion does.\n\n' +
    'If the picture is not food, set recognised to false, return an empty items list, and say what ' +
    'you actually see. Never invent a plausible meal.\n\n' +
    'Be honest rather than precise-sounding: a round number you believe beats a decimal you do not.';

  async function estimate(file) {
    const k = key();
    if (!k) return { ok: false, needsKey: true, error: 'No API key set yet.' };

    let img;
    try { img = await shrink(file, 1024); }
    catch (e) { return { ok: false, error: e.message }; }

    const body = {
      model: model(),
      max_tokens: 4000,
      output_config: {
        effort: 'low',                      /* reading a plate is not hard reasoning */
        format: { type: 'json_schema', schema: SCHEMA }
      },
      messages: [{
        role: 'user',
        content: [
          { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: img.b64 } },
          { type: 'text', text: PROMPT }
        ]
      }]
    };

    let res;
    try {
      res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-api-key': k,
          'anthropic-version': API_VERSION,
          'anthropic-dangerous-direct-browser-access': 'true'
        },
        body: JSON.stringify(body)
      });
    } catch (e) {
      return { ok: false, error: 'Could not reach the Claude API. Check your connection.' };
    }

    if (!res.ok) {
      let detail = '';
      try { const j = await res.json(); detail = (j.error && j.error.message) || ''; } catch (e) {}
      const friendly =
        res.status === 401 ? 'That API key was rejected. Check it in Settings.' :
        res.status === 403 ? 'That key is not allowed to use this model.' :
        res.status === 429 ? 'Rate limited by the API — wait a moment and try again.' :
        res.status === 400 ? ('The API refused the request. ' + detail) :
        res.status >= 500 ? 'The Claude API is having trouble. Try again shortly.' :
        ('The API returned ' + res.status + '. ' + detail);
      return { ok: false, error: friendly, status: res.status };
    }

    let data;
    try { data = await res.json(); } catch (e) { return { ok: false, error: 'The API sent something unreadable.' }; }

    /* A safety decline comes back as a normal 200, so check before reading. */
    if (data.stop_reason === 'refusal') return { ok: false, error: 'The model declined to answer for this image.' };
    if (data.stop_reason === 'max_tokens') return { ok: false, error: 'The answer was cut off. Try a simpler photo.' };

    const textBlock = (data.content || []).find(b => b.type === 'text');
    if (!textBlock) return { ok: false, error: 'No answer came back for that photo.' };

    let parsed;
    try { parsed = JSON.parse(textBlock.text); }
    catch (e) { return { ok: false, error: 'The estimate came back malformed.' }; }

    if (!parsed.recognised || !Array.isArray(parsed.items) || !parsed.items.length) {
      return { ok: false, notFood: true, error: parsed.note || 'No food could be made out in that photo.' };
    }

    const items = parsed.items.map(normalise).filter(Boolean);
    if (!items.length) return { ok: false, error: 'The estimate had no usable numbers in it.' };

    return { ok: true, items, note: parsed.note || '', dataUrl: img.dataUrl, usage: data.usage || null, model: data.model || model() };
  }

  /** Clamp whatever comes back into something a diary entry can hold. */
  function normalise(it) {
    const num = (v, max) => {
      const n = Number(v);
      return (!isFinite(n) || n < 0) ? 0 : Math.min(n, max);
    };
    const name = String(it.name || '').trim().slice(0, 60);
    if (!name) return null;
    return {
      name,
      portion: String(it.portion || '').trim().slice(0, 40) || 'serving',
      grams: Math.round(num(it.grams, 3000)),
      kcal: Math.round(num(it.kcal, 5000)),
      p: Math.round(num(it.protein_g, 400) * 10) / 10,
      c: Math.round(num(it.carbs_g, 800) * 10) / 10,
      f: Math.round(num(it.fat_g, 400) * 10) / 10,
      confidence: ['high', 'medium', 'low'].indexOf(it.confidence) >= 0 ? it.confidence : 'low'
    };
  }

  function toEntry(item) {
    return {
      k: 'photo', n: item.name, q: 1, u: item.portion || 'serving',
      kcal: item.kcal, p: item.p, c: item.c, f: item.f,
      na: 0, fib: 0, sug: 0, caf: 0, alc: 0,
      src: 'photo', conf: item.confidence, at: Date.now()
    };
  }

  return { MODELS, DEFAULT_MODEL, configured, key, model, estimate, shrink, toEntry, normalise, SCHEMA };
})();
