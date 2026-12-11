/* ===========================================================================
   reel.js — the full-screen story reel.

   Two of them:

     · the walkthrough, once, the first time she opens the app
     · the daily reel, once each new day, with her streak and her numbers

   It renders into its own host element outside the app's normal render tree,
   so a state change behind it does not restart an animation mid-slide.

   Conventions: tap the right side to go forward, the left to go back, swipe
   down or hit Escape to leave. Slides auto-advance except the ones with real
   reading on them — a letter from Danil never times out from under her.
   =========================================================================== */
window.FIT = window.FIT || {};
FIT.REEL = (function () {
  'use strict';

  let host = null;
  let st = null;       /* { slides, i, timer, startedAt, onDone, kind, paused } */

  const esc = (x) => String(x == null ? '' : x)
    .replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const active = () => !!st;

  /* ----------------------------------------------------------------------
     Opening and closing
     ---------------------------------------------------------------------- */
  function open(slides, opts) {
    const o = opts || {};
    const list = (slides || []).filter(Boolean);
    if (!list.length) { if (o.onDone) o.onDone(); return; }
    host = host || document.getElementById('reelHost');
    if (!host) { if (o.onDone) o.onDone(); return; }
    st = { slides: list, i: 0, timer: null, onDone: o.onDone || null, kind: o.kind || 'reel', paused: false };
    document.documentElement.classList.add('reeling');
    bind();
    draw();
  }

  function close(finished) {
    if (!st) return;
    const done = st.onDone;
    clearTimeout(st.timer);
    st = null;
    document.documentElement.classList.remove('reeling');
    if (host) host.innerHTML = '';
    unbind();
    if (done) done(!!finished);
  }

  function next() {
    if (!st) return;
    if (st.i >= st.slides.length - 1) { close(true); return; }
    st.i++; draw();
  }
  function back() {
    if (!st || st.i === 0) return;
    st.i--; draw();
  }
  function jump(n) { if (st && n >= 0 && n < st.slides.length) { st.i = n; draw(); } }

  /* ----------------------------------------------------------------------
     Input
     ---------------------------------------------------------------------- */
  let bound = false, touchY = null, touchX = null;

  function onKey(e) {
    if (!st) return;
    if (e.key === 'Escape') { e.preventDefault(); close(false); }
    else if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter') { e.preventDefault(); next(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); back(); }
  }
  function onTouchStart(e) {
    if (!st || !e.touches || !e.touches[0]) return;
    touchY = e.touches[0].clientY; touchX = e.touches[0].clientX;
    pause(true);
  }
  function onTouchEnd(e) {
    if (!st) return;
    pause(false);
    const t = (e.changedTouches && e.changedTouches[0]) || null;
    if (!t || touchY == null) { touchY = touchX = null; return; }
    const dy = t.clientY - touchY, dx = t.clientX - touchX;
    touchY = touchX = null;
    if (dy > 90 && Math.abs(dy) > Math.abs(dx)) { close(false); return; }
    if (dx < -60 && Math.abs(dx) > Math.abs(dy)) { next(); return; }
    if (dx > 60 && Math.abs(dx) > Math.abs(dy)) { back(); }
  }
  function pause(on) {
    if (!st) return;
    st.paused = !!on;
    const bar = host && host.querySelector('.rbar i.live');
    if (bar) bar.style.animationPlayState = on ? 'paused' : 'running';
    if (on) clearTimeout(st.timer);
    else schedule();
  }

  function bind() {
    if (bound) return;
    document.addEventListener('keydown', onKey, true);
    document.addEventListener('touchstart', onTouchStart, { passive: true });
    document.addEventListener('touchend', onTouchEnd, { passive: true });
    bound = true;
  }
  function unbind() {
    if (!bound) return;
    document.removeEventListener('keydown', onKey, true);
    document.removeEventListener('touchstart', onTouchStart);
    document.removeEventListener('touchend', onTouchEnd);
    bound = false;
  }

  function schedule() {
    if (!st) return;
    clearTimeout(st.timer);
    const s = st.slides[st.i];
    const ms = s.hold === 0 ? 0 : (s.hold || 6500);
    if (!ms || st.paused || api._test) return;
    st.timer = setTimeout(function () { if (st && !st.paused) next(); }, ms);
  }

  /* ----------------------------------------------------------------------
     Drawing
     ---------------------------------------------------------------------- */
  function draw() {
    if (!st || !host) return;
    const s = st.slides[st.i];
    const n = st.slides.length;
    const ms = s.hold === 0 ? 0 : (s.hold || 6500);

    const bars = st.slides.map(function (_, k) {
      const cls = k < st.i ? 'done' : k === st.i ? (ms ? 'live' : 'held') : '';
      const style = (k === st.i && ms) ? ' style="animation-duration:' + ms + 'ms"' : '';
      return '<span class="rbar"><i class="' + cls + '"' + style + '></i></span>';
    }).join('');

    host.innerHTML =
      '<div class="reel ' + (s.theme || 'plain') + (st.drawn ? '' : ' first') +
        '" role="dialog" aria-modal="true" aria-label="' + esc(s.aria || 'Daily summary') + '">' +
        '<div class="rtop">' +
          '<div class="rbars">' + bars + '</div>' +
          '<div class="rhead">' +
            '<span class="rkind">' + esc(s.kicker || '') + '</span>' +
            '<button class="rclose" data-reel="close" aria-label="Close">' +
              '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>' +
          '</div>' +
        '</div>' +
        '<button class="rzone left" data-reel="back" aria-label="Previous slide"></button>' +
        '<div class="rbody" id="rbody">' + (s.html || '') + '</div>' +
        '<div class="rfoot">' +
          (s.cta
            ? '<button class="btn primary full" data-reel="' + (s.ctaAct || 'next') + '"' +
              (s.ctaTab ? ' data-tab="' + esc(s.ctaTab) + '"' : '') + '>' + esc(s.cta) + '</button>'
            : '<div class="rhint">' + esc(st.i === n - 1 ? 'Tap to finish' : 'Tap to keep going') + '</div>') +
        '</div>' +
      '</div>';

    /* Tapping the card moves on. Buttons, links, inputs and an open text
       selection are all left alone, and a scroll gesture never fires a
       click, so reading a long letter does not skip the slide. */
    const card = host.querySelector('.reel');
    if (card) card.addEventListener('click', function (ev) {
      if (ev.target.closest('[data-reel],button,a,input,select,textarea,summary,label')) return;
      try { if (String(window.getSelection())) return; } catch (e) { /* no selection API */ }
      next();
    });

    host.querySelectorAll('[data-reel]').forEach(function (b) {
      b.addEventListener('click', function (ev) {
        ev.stopPropagation();
        const a = b.getAttribute('data-reel');
        if (a === 'next') next();
        else if (a === 'back') back();
        else if (a === 'close') close(false);
        else if (a === 'goto') {
          const tab = b.getAttribute('data-tab');
          close(true);
          if (tab && FIT.UI.h) { FIT.UI.h.ui.tab = tab; FIT.STORE.setPref('tab', tab); FIT.UI.render(); }
        }
      });
    });

    st.drawn = true;                 /* the card only fades in once, not per slide */
    if (s.after) { try { s.after(host); } catch (e) { console.error(e); } }
    countUp(host);
    schedule();
  }

  /* Numbers that tick up. Honest about the destination — it always lands on
     the real value, and respects a reduced-motion preference. */
  function countUp(root) {
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    root.querySelectorAll('[data-count]').forEach(function (el) {
      const to = parseFloat(el.getAttribute('data-count'));
      const dp = +(el.getAttribute('data-dp') || 0);
      const pre = el.getAttribute('data-pre') || '';
      const post = el.getAttribute('data-post') || '';
      if (!isFinite(to)) return;
      const show = (v) => { el.textContent = pre + (dp ? v.toFixed(dp) : Math.round(v).toLocaleString()) + post; };
      if (reduce) { show(to); return; }
      const dur = 900, t0 = performance.now();
      const step = function (t) {
        const k = Math.min(1, (t - t0) / dur);
        show(to * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(step); else show(to);
      };
      show(0);
      requestAnimationFrame(step);
    });
  }

  /* ----------------------------------------------------------------------
     Slide helpers, used by the builders in reels.js
     ---------------------------------------------------------------------- */
  const num = (v, o) => {
    const p = o || {};
    return '<span class="bignum" data-count="' + v + '"' +
      (p.dp ? ' data-dp="' + p.dp + '"' : '') +
      (p.pre ? ' data-pre="' + esc(p.pre) + '"' : '') +
      (p.post ? ' data-post="' + esc(p.post) + '"' : '') + '>0</span>';
  };

  const flames = (n) => '<div class="flames" aria-hidden="true">' +
    Array.from({ length: Math.min(9, Math.max(3, Math.round(n / 4) + 3)) }, function (_, i) {
      return '<span style="--i:' + i + '"></span>';
    }).join('') + '</div>';

  const confetti = (n) => '<div class="confetti" aria-hidden="true">' +
    Array.from({ length: n || 26 }, function (_, i) {
      return '<span style="--i:' + i + ';--x:' + (Math.round((i * 37) % 100)) + '%;--h:' + ((i * 47) % 360) + '"></span>';
    }).join('') + '</div>';

  const api = { open, close, next, back, jump, active, num, flames, confetti, esc, _test: false };
  return api;
})();
