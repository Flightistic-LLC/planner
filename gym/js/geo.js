/* ===========================================================================
   geo.js — checking she is actually at the gym when she logs a gym session.

   What this does: the gym's spot is saved once, standing in the doorway. From
   then on, marking a session done takes one location reading and stamps the
   log with it — "verified at Gold's", or "logged from 3.2 km away", or "no
   location". Both phones see the same stamp.

   What this deliberately does NOT do: refuse the log. A browser cannot prove
   where a person is. GPS indoors is bad, gyms are often in big buildings or
   basements, and anyone who wants to fake a location can. So this is a badge
   and not a lock — honest accountability instead of a security theatre that
   would lock her out of her own diary every time the signal dropped.

   It also refuses to pretend. If the reading is less accurate than the radius
   it is being tested against, the answer is "cannot tell", not a guess.
   =========================================================================== */
window.FIT = window.FIT || {};
FIT.GEO = (function () {
  'use strict';

  const DEFAULT_RADIUS = 150;        /* metres — a generous building-sized ring */
  const MAX_WAIT = 12000;

  const supported = () => typeof navigator !== 'undefined' && !!navigator.geolocation;

  /* Haversine, in metres. */
  function distance(a, b) {
    const R = 6371000, rad = Math.PI / 180;
    const dLat = (b.lat - a.lat) * rad, dLon = (b.lon - a.lon) * rad;
    const la1 = a.lat * rad, la2 = b.lat * rad;
    const h = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(la1) * Math.cos(la2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
  }

  function pretty(m) {
    if (m == null) return '—';
    if (m < 950) return Math.round(m / 10) * 10 + ' m';
    return (m / 1000).toFixed(m < 9500 ? 1 : 0) + ' km';
  }

  /** One reading. Resolves with {ok, lat, lon, acc} or {ok:false, reason, msg}. */
  function read(opts) {
    const o = opts || {};
    return new Promise(function (resolve) {
      if (!supported()) {
        resolve({ ok: false, reason: 'unsupported', msg: 'This browser has no location access at all.' });
        return;
      }
      let settled = false;
      const done = (v) => { if (!settled) { settled = true; resolve(v); } };
      const timer = setTimeout(function () {
        done({ ok: false, reason: 'timeout', msg: 'Location took too long to answer. Indoors that is normal — it is not you.' });
      }, o.timeout || MAX_WAIT);

      navigator.geolocation.getCurrentPosition(
        function (pos) {
          clearTimeout(timer);
          done({ ok: true, lat: pos.coords.latitude, lon: pos.coords.longitude,
                 acc: pos.coords.accuracy == null ? null : Math.round(pos.coords.accuracy), at: Date.now() });
        },
        function (err) {
          clearTimeout(timer);
          const map = {
            1: { reason: 'denied', msg: 'Location is switched off for this app. Nothing breaks — the session just logs without a gym stamp.' },
            2: { reason: 'unavailable', msg: 'Your phone could not get a fix. Thick walls and basements do this constantly.' },
            3: { reason: 'timeout', msg: 'Location took too long to answer. Indoors that is normal — it is not you.' }
          };
          done({ ok: false, ...(map[err && err.code] || { reason: 'error', msg: 'Location did not work this time.' }) });
        },
        { enableHighAccuracy: true, timeout: (o.timeout || MAX_WAIT) - 500, maximumAge: 30000 }
      );
    });
  }

  /* ----------------------------------------------------------------------
     Verdicts. Every one of these is written to be shown to both of them.
     ---------------------------------------------------------------------- */
  function verdict(place, fix) {
    if (!place) {
      return { state: 'noplace', tone: 'neutral', badge: 'no gym saved',
        line: 'The gym’s spot has not been saved yet, so there is nothing to check against.',
        fix: 'Next time you are standing in the gym, open Settings → Gym check-in and save the spot. It takes one tap and then this works forever.' };
    }
    if (!fix || !fix.ok) {
      return { state: 'nogps', tone: 'neutral', badge: 'no location',
        line: fix && fix.msg ? fix.msg : 'No location reading.',
        fix: 'The session is logged either way. It just does not carry a gym stamp.' };
    }
    const d = distance(place, fix);
    const r = place.radius || DEFAULT_RADIUS;
    const acc = fix.acc;

    /* Refuse to guess when the reading is vaguer than the question. */
    if (acc != null && acc > r && d < acc) {
      return { state: 'unsure', tone: 'neutral', badge: 'cannot tell', dist: d, acc: acc,
        line: 'Your phone is only accurate to about ' + pretty(acc) + ' right now, which is wider than the ' +
          pretty(r) + ' ring around ' + (place.label || 'the gym') + '. So this genuinely cannot say either way.',
        fix: 'That is usually a basement or a steel building. Outside the door it will read properly.' };
    }
    if (d <= r) {
      return { state: 'verified', tone: 'good', badge: 'at ' + (place.label || 'the gym'), dist: d, acc: acc,
        line: 'Checked in at ' + (place.label || 'the gym') + (acc != null ? ' (±' + pretty(acc) + ')' : '') + '.',
        fix: '' };
    }
    if (d <= r * 3) {
      return { state: 'near', tone: 'warning', badge: pretty(d) + ' out', dist: d, acc: acc,
        line: 'You are ' + pretty(d) + ' from ' + (place.label || 'the gym') + ' — close, but outside the ring.',
        fix: 'If this keeps happening at the gym itself, widen the ring in Settings → Gym check-in. The building may just be bigger than 150 m.' };
    }
    return { state: 'away', tone: 'serious', badge: pretty(d) + ' away', dist: d, acc: acc,
      line: 'This was logged ' + pretty(d) + ' from ' + (place.label || 'the gym') + '.',
      fix: 'Which is completely fine if you trained somewhere else — but it is what ' +
        'the other person sees, so say so rather than letting the stamp do the talking.' };
  }

  /** The whole flow: read, judge, hand back something storable. */
  async function check(place, opts) {
    if (!place) return verdict(null, null);
    const fix = await read(opts);
    const v = verdict(place, fix);
    return v;
  }

  /** Trim a verdict down to what goes in the log and syncs to the other phone. */
  function toRecord(v) {
    if (!v) return null;
    return {
      state: v.state,
      dist: v.dist == null ? null : Math.round(v.dist),
      acc: v.acc == null ? null : v.acc,
      at: Date.now()
    };
  }

  /** Re-render a stored stamp without taking a new reading. */
  function describe(rec, place) {
    if (!rec) return null;
    const name = (place && place.label) || 'the gym';
    const tone = { verified: 'good', near: 'warning', away: 'serious' }[rec.state] || 'neutral';
    const badge = rec.state === 'verified' ? 'at ' + name
      : rec.state === 'near' || rec.state === 'away' ? pretty(rec.dist) + (rec.state === 'near' ? ' out' : ' away')
      : rec.state === 'unsure' ? 'cannot tell' : rec.state === 'noplace' ? 'no gym saved' : 'no location';
    return { state: rec.state, tone: tone, badge: badge, dist: rec.dist, acc: rec.acc };
  }

  return { DEFAULT_RADIUS, supported, distance, pretty, read, verdict, check, toRecord, describe };
})();
