/* ===========================================================================
   pets.js — Georgia and Oliver.

   Two goldendoodles who live on the streak. Danil's rules, exactly:

     - they are alive while she keeps showing up
     - more than 5 missed days in a row and they stop being alive
     - the only way back is another 5 days of consistency

   Everything here is DERIVED from the day log by walking it forward. Nothing
   extra is stored, which matters for two reasons: the state cannot drift out
   of sync with the thing it is supposed to represent, and it survives a merge
   between her phone and Danil's without a special case.

   One deliberate softness: a day counts as "showing up" if she logged
   anything at all -- a weight, a meal, a workout, a grade. The dogs are not
   a second scoreboard for whether the day went well. They only ask that she
   turned up.
   =========================================================================== */
(function () {
  'use strict';
  const S = FIT.STORE, N = FIT.NUTRITION;

  const GRACE = 5;      /* missed days allowed before they go */
  const REVIVE = 5;     /* consecutive days to bring them back */

  const DOGS = [
    /* Georgia is the white one. Her shade has to work harder than Oliver's:
       cream on cream disappears, and her tail vanished entirely at first. */
    { id: 'georgia', name: 'Georgia', sex: 'f',
      coat: '#faf5ec', shade: '#cdbb9f', ear: '#dfd0b8', nose: '#7d6a56' },
    { id: 'oliver', name: 'Oliver', sex: 'm',
      coat: '#e9b76b', shade: '#cf9442', ear: '#d9a24f', nose: '#6b4f33' }
  ];

  /** Did she turn up at all on this date? */
  function present(personKey, dateStr) {
    try {
      if (FIT.REELS && FIT.REELS.present) return FIT.REELS.present(personKey, dateStr);
    } catch (e) { /* fall through */ }
    const d = S.state.data[personKey] || {};
    const rec = (d.days || {})[dateStr];
    if (!rec) return false;
    const meals = rec.meals || {};
    return !!(rec.w > 0 || meals.b || meals.l || meals.d ||
      (rec.workout && rec.workout.done) ||
      (rec.log && Object.keys(rec.log).some(function (k) { return (rec.log[k] || []).length; })));
  }

  /**
   * Walk from the first day she could have logged up to `date`, carrying the
   * dogs' state forward. A fold, not a guess: the same history always gives
   * the same answer.
   */
  function state(personKey, dateStr) {
    const d = S.state.data[personKey] || {};
    const prof = d.profile || {};
    const start = prof.startDate || dateStr;
    const span = Math.max(0, N.daysBetween(start, dateStr));

    let alive = true;      /* they start alive. She has not lost anything yet. */
    let gap = 0;           /* consecutive missed days right now */
    let run = 0;           /* consecutive present days right now */
    let everLost = false;

    for (let i = 0; i <= span; i++) {
      const day = N.addDays(start, i);
      if (present(personKey, day)) {
        run++; gap = 0;
        if (!alive && run >= REVIVE) { alive = true; }
      } else {
        /* today not being logged YET is not a miss -- the day is not over */
        if (day === dateStr) break;
        gap++; run = 0;
        if (alive && gap > GRACE) { alive = false; everLost = true; }
      }
    }

    const todayDone = present(personKey, dateStr);
    let status;
    if (!alive) status = run > 0 ? 'coming-back' : 'gone';
    else if (gap === 0 && todayDone) status = 'happy';
    else if (gap === 0) status = 'waiting';     /* yesterday fine, today not in yet */
    else status = 'worried';                    /* inside the grace window */

    return {
      alive: alive, status: status, everLost: everLost,
      run: run, gap: gap,
      graceLeft: Math.max(0, GRACE - gap),      /* missed days left before they go */
      reviveLeft: Math.max(0, REVIVE - run),    /* present days left to bring them back */
      GRACE: GRACE, REVIVE: REVIVE,
      dogs: DOGS
    };
  }

  /* -------------------------------------------------------------------------
     The drawing. One goldendoodle, parameterised by coat, built from plain
     shapes so it scales cleanly and costs nothing to animate.
     ------------------------------------------------------------------------- */
  function dog(spec, st) {
    const cls = 'dog dog-' + spec.id + ' is-' + st.status + (st.alive ? '' : ' is-out');
    const curl = function (cx, cy, r) {
      return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + spec.shade + '" opacity=".55"/>';
    };
    return '' +
    '<svg class="' + cls + '" viewBox="0 0 120 128" role="img" aria-label="' + spec.name + '">' +
      '<defs>' +
        '<radialGradient id="g-' + spec.id + '" cx="38%" cy="28%" r="78%">' +
          '<stop offset="0" stop-color="#fff" stop-opacity=".55"/>' +
          '<stop offset="1" stop-color="#fff" stop-opacity="0"/>' +
        '</radialGradient>' +
      '</defs>' +

      /* tail — wags from the hip */
      '<g class="tail">' +
        '<path d="M86 96c10-2 16-10 15-20" stroke="' + spec.shade + '" stroke-width="10" ' +
          'stroke-linecap="round" fill="none"/>' +
        '<circle cx="101" cy="74" r="7" fill="' + spec.shade + '"/>' +
        '<circle cx="101" cy="74" r="4.5" fill="' + spec.coat + '"/>' +
      '</g>' +

      /* body */
      '<g class="body">' +
        '<ellipse cx="60" cy="98" rx="31" ry="24" fill="' + spec.coat + '"/>' +
        curl(40, 104, 7) + curl(56, 110, 8) + curl(74, 103, 7) + curl(47, 92, 6) + curl(70, 90, 6) +
        /* front legs */
        '<rect x="44" y="104" width="12" height="20" rx="6" fill="' + spec.coat + '"/>' +
        '<rect x="64" y="104" width="12" height="20" rx="6" fill="' + spec.coat + '"/>' +
        '<ellipse cx="50" cy="123" rx="7" ry="4" fill="' + spec.shade + '"/>' +
        '<ellipse cx="70" cy="123" rx="7" ry="4" fill="' + spec.shade + '"/>' +
      '</g>' +

      /* head — the whole thing bobs */
      '<g class="head">' +
        /* ears behind the face */
        '<g class="ear ear-l"><ellipse cx="29" cy="58" rx="12" ry="19" fill="' + spec.ear + '"/>' +
          curl(26, 50, 5) + curl(31, 64, 5) + '</g>' +
        '<g class="ear ear-r"><ellipse cx="91" cy="58" rx="12" ry="19" fill="' + spec.ear + '"/>' +
          curl(94, 50, 5) + curl(89, 64, 5) + '</g>' +

        '<circle cx="60" cy="52" r="30" fill="' + spec.coat + '"/>' +
        /* curly fringe */
        curl(42, 32, 9) + curl(60, 26, 10) + curl(78, 32, 9) + curl(34, 46, 7) + curl(86, 46, 7) +
        '<circle cx="60" cy="52" r="30" fill="url(#g-' + spec.id + ')"/>' +

        /* muzzle */
        '<ellipse cx="60" cy="64" rx="16" ry="12" fill="#fff" opacity=".82"/>' +
        '<ellipse class="nose" cx="60" cy="58" rx="6" ry="4.5" fill="' + spec.nose + '"/>' +
        '<path d="M60 62v4M60 66c-3 0-5-1.5-5-3M60 66c3 0 5-1.5 5-3" stroke="' + spec.nose + '" ' +
          'stroke-width="1.8" stroke-linecap="round" fill="none" opacity=".75"/>' +
        /* tongue, only when happy */
        '<path class="tongue" d="M60 68c4 0 6 3 6 6s-2 5-6 5-6-2-6-5 2-6 6-6Z" fill="#e8738c"/>' +

        /* eyes */
        '<g class="eyes">' +
          '<ellipse class="eye" cx="48" cy="47" rx="4.4" ry="5" fill="#2b2118"/>' +
          '<ellipse class="eye" cx="72" cy="47" rx="4.4" ry="5" fill="#2b2118"/>' +
          '<circle cx="49.6" cy="45" r="1.6" fill="#fff"/>' +
          '<circle cx="73.6" cy="45" r="1.6" fill="#fff"/>' +
        '</g>' +
        /* shut eyes, shown when they are out */
        '<g class="eyes-shut">' +
          '<path d="M43.5 47q4.5 4 9 0M67.5 47q4.5 4 9 0" stroke="#2b2118" stroke-width="2.4" ' +
            'stroke-linecap="round" fill="none"/>' +
        '</g>' +
      '</g>' +

      /* sleeping z, only when they are out */
      '<g class="zzz">' +
        '<text x="94" y="30" font-size="15" font-weight="700" fill="currentColor" opacity=".55">z</text>' +
        '<text x="104" y="19" font-size="11" font-weight="700" fill="currentColor" opacity=".4">z</text>' +
      '</g>' +
    '</svg>';
  }

  /** The line under the pair. Written to never scold her. */
  function message(st, partnerName) {
    const names = 'Georgia and Oliver';
    switch (st.status) {
      case 'happy':
        return st.run >= 30 ? names + ' have been with you ' + st.run + ' days straight. They are extremely smug about it.'
             : st.run >= 7  ? names + ' are thrilled. ' + st.run + ' days in a row.'
             : names + ' are wide awake and very pleased with you.';
      case 'waiting':
        return names + ' are by the door waiting for today. Log anything at all and they settle.';
      case 'worried':
        return st.graceLeft > 0
          ? names + ' are okay, just looking at the door. ' + st.gap + (st.gap === 1 ? ' day' : ' days') +
            ' missed — they can hold on for ' + st.graceLeft + ' more.'
          : names + ' are hanging on by a thread. One more missed day and they drift off.';
      case 'coming-back':
        return names + ' are stirring. ' + st.run + ' of ' + st.REVIVE +
          ' days done — ' + st.reviveLeft + ' more and they are back on their feet.';
      default:
        return names + ' are fast asleep. Five days in a row wakes them, and they are not cross with you. They never are.';
    }
  }

  FIT.PETS = { DOGS: DOGS, GRACE: GRACE, REVIVE: REVIVE, state: state, dog: dog, message: message, present: present };
})();
