/* ===========================================================================
   scan.js — barcodes, and the Open Food Facts lookup behind them.

   Scanning uses the browser's own BarcodeDetector where it exists (Chrome on
   Android, and desktop Chrome). Safari does not have it, so iPhone gets the
   same feature through typing the number under the barcode — slower, but it
   works on every phone and needs no third-party library.

   Lookups go to Open Food Facts, which is free, needs no key, and answers
   CORS requests from a browser. It is a volunteer database: entries can be
   missing or wrong, so anything it returns is shown with its source and is
   editable before it goes in the diary.
   =========================================================================== */
window.FIT = window.FIT || {};
FIT.SCAN = (() => {
  'use strict';

  const API = 'https://world.openfoodfacts.org';
  const UA = 'DanilTownePlanner/1.0';

  const supported = () => typeof window.BarcodeDetector !== 'undefined';
  const cameraPossible = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);

  /* =======================================================================
     Open Food Facts
     ======================================================================= */

  /** Their sodium is in GRAMS per 100 g. Ours is milligrams. Easy to get wrong. */
  function fromProduct(p) {
    if (!p) return null;
    const n = p.nutriments || {};
    const num = (k) => {
      const v = n[k];
      return (typeof v === 'number' && isFinite(v)) ? v : 0;
    };
    const kcal100 = num('energy-kcal_100g') ||
      (num('energy_100g') ? num('energy_100g') / 4.184 : 0);
    if (!kcal100 && !num('proteins_100g') && !num('carbohydrates_100g')) return null;

    const name = (p.product_name || '').trim() || 'Unnamed product';
    const brand = (p.brands || '').split(',')[0].trim();

    const food = {
      name: name, brand: brand, unit: 'g', g: 1, step: 10,
      kcal: kcal100 / 100,
      p: num('proteins_100g') / 100,
      c: num('carbohydrates_100g') / 100,
      f: num('fat_100g') / 100,
      na: (num('sodium_100g') * 1000) / 100,          /* g -> mg */
      fib: num('fiber_100g') / 100,
      sug: num('sugars_100g') / 100,
      alt: [], tags: [], off: true, code: p.code || ''
    };

    /* If the label states a serving, offer it — that is how people eat it. */
    const sq = parseFloat(p.serving_quantity);
    if (sq > 0 && sq < 2000) {
      /* their serving_size often already reads "1 container (128 g)", and the
         UI prints the count itself, so drop a leading count to avoid "1 1 cup" */
      let label = (p.serving_size || '').trim().replace(/^1\s+/, '');
      if (!label || label.length > 28) label = 'serving (' + Math.round(sq) + ' g)';
      food.alt.push({ l: label, m: sq });
    }
    food.alt.push({ l: 'oz', m: 28.35 });
    return food;
  }

  async function lookup(code) {
    const clean = String(code || '').replace(/\D/g, '');
    if (clean.length < 6) return { ok: false, error: 'That is not a barcode number.' };
    let res;
    try {
      res = await fetch(API + '/api/v2/product/' + encodeURIComponent(clean) +
        '.json?fields=product_name,brands,quantity,serving_size,serving_quantity,nutriments,code',
        { headers: { 'Accept': 'application/json' } });
    } catch (e) {
      return { ok: false, offline: true, error: 'No connection, so the barcode could not be looked up. You can still add it by hand.' };
    }
    if (!res.ok) return { ok: false, error: 'Open Food Facts is not answering right now (' + res.status + '). You can still add it by hand.' };
    let data;
    try { data = await res.json(); } catch (e) { return { ok: false, error: 'Open Food Facts sent something unreadable.' }; }
    if (!data || data.status !== 1 || !data.product) {
      return { ok: false, notFound: true, code: clean, error: 'No product with that barcode in Open Food Facts yet. Add it by hand and it is yours from then on.' };
    }
    const food = fromProduct(data.product);
    if (!food) return { ok: false, notFound: true, code: clean, error: 'That product is in Open Food Facts but has no nutrition numbers on it. Add them by hand.' };
    return { ok: true, food, code: clean };
  }

  /** Text search. Their search endpoint is often busy, so failure is normal
      and the caller falls back to the built-in catalogue without complaint. */
  async function searchOnline(q, limit) {
    const term = String(q || '').trim();
    if (term.length < 3) return { ok: false, results: [] };
    try {
      const url = API + '/cgi/search.pl?search_terms=' + encodeURIComponent(term) +
        '&search_simple=1&action=process&json=1&page_size=' + (limit || 12) +
        '&fields=product_name,brands,serving_size,serving_quantity,nutriments,code';
      const res = await fetch(url, { headers: { 'Accept': 'application/json' } });
      if (!res.ok) return { ok: false, results: [], busy: true };
      const data = await res.json();
      const out = [];
      (data.products || []).forEach(p => {
        const food = fromProduct(p);
        if (food && food.name !== 'Unnamed product') out.push({ id: 'off:' + (p.code || food.name), food });
      });
      return { ok: true, results: out };
    } catch (e) {
      return { ok: false, results: [], busy: true };
    }
  }

  /* =======================================================================
     Camera
     ======================================================================= */
  const cam = { stream: null, detector: null, timer: null, video: null, stopped: true };

  async function start(videoEl, onCode, onError) {
    cam.stopped = false;
    if (!cameraPossible()) { onError && onError('This browser will not give the page a camera.'); return false; }
    if (!supported()) { onError && onError('nodetector'); return false; }
    try {
      cam.detector = new window.BarcodeDetector({
        formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'code_39']
      });
    } catch (e) { onError && onError('nodetector'); return false; }

    try {
      cam.stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 } }, audio: false
      });
    } catch (e) {
      onError && onError(e && e.name === 'NotAllowedError'
        ? 'Camera permission was declined. Type the number under the barcode instead.'
        : 'No camera available. Type the number under the barcode instead.');
      return false;
    }
    if (cam.stopped) { stop(); return false; }

    cam.video = videoEl;
    videoEl.srcObject = cam.stream;
    videoEl.setAttribute('playsinline', '');
    videoEl.muted = true;
    try { await videoEl.play(); } catch (e) { /* some browsers resolve late */ }

    let last = '', lastAt = 0;
    cam.timer = setInterval(async () => {
      if (cam.stopped || !cam.detector || !cam.video || cam.video.readyState < 2) return;
      let found;
      try { found = await cam.detector.detect(cam.video); } catch (e) { return; }
      if (!found || !found.length) return;
      const code = found[0].rawValue;
      const now = Date.now();
      if (code && (code !== last || now - lastAt > 2500)) {
        last = code; lastAt = now;
        onCode && onCode(code);
      }
    }, 350);
    return true;
  }

  function stop() {
    cam.stopped = true;
    clearInterval(cam.timer); cam.timer = null;
    if (cam.stream) { cam.stream.getTracks().forEach(t => { try { t.stop(); } catch (e) {} }); cam.stream = null; }
    if (cam.video) { try { cam.video.srcObject = null; } catch (e) {} cam.video = null; }
    cam.detector = null;
  }

  return { supported, cameraPossible, lookup, searchOnline, fromProduct, start, stop, API };
})();
