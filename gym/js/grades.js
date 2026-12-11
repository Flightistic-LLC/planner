/* ===========================================================================
   grades.js — classes, the daily ask, and the grade streak.

   Danil's rule: every class at 80 or above, and a grade check with him every
   Sunday. So the app asks once a day — asks, never blocks — and keeps a
   streak of answered days so there is real data by Sunday instead of one
   panicked guess.

   "Answered" includes saying nothing changed. That is the whole reason the
   streak is keepable: on a day with no new marks, one tap keeps it alive.

   The tone rule is the same as everywhere else in this app: honest about the
   number, never unkind about her. A class under 80 gets said plainly, and
   then gets a plan — not a telling-off.
   =========================================================================== */
window.FIT = window.FIT || {};
FIT.GRADES = (function () {
  'use strict';
  const N = FIT.NUTRITION;

  const TARGET = 80;          /* Danil's floor, for every class */
  const CHECK_DAY = 0;        /* Sunday, per Date#getDay */

  const BANDS = [
    { k: 'excellent', min: 93, label: 'Crushing it',   tone: 'good' },
    { k: 'strong',    min: 87, label: 'Strong',        tone: 'good' },
    { k: 'good',      min: 80, label: 'Above the line', tone: 'good' },
    { k: 'close',     min: 77, label: 'Just under',    tone: 'warning' },
    { k: 'below',     min: 70, label: 'Below 80',      tone: 'warning' },
    { k: 'urgent',    min: 0,  label: 'Needs a plan',  tone: 'serious' }
  ];

  const band = (pct) => BANDS.find((b) => pct >= b.min) || BANDS[BANDS.length - 1];

  /* ---------------------------------------------------------------
     Reading what is stored
     --------------------------------------------------------------- */
  const doc = (personKey) => FIT.STORE.state.data[personKey] || {};

  function classes(personKey) {
    const c = doc(personKey).classes || {};
    return Object.keys(c).map((k) => c[k]).filter(Boolean)
      .sort((a, b) => (a.order || 0) - (b.order || 0) || String(a.name).localeCompare(String(b.name)));
  }

  function log(personKey) { return doc(personKey).grades || {}; }

  /** The most recent mark for a class on or before `date`, with its date. */
  function latest(personKey, classId, date) {
    const g = log(personKey);
    const days = Object.keys(g).filter((d) => (!date || d <= date) && g[d] && g[d].marks &&
      typeof g[d].marks[classId] === 'number').sort();
    if (!days.length) return null;
    const d = days[days.length - 1];
    return { pct: g[d].marks[classId], date: d, days: days };
  }

  /** The one before the most recent, so we can show movement. */
  function previous(personKey, classId, date) {
    const l = latest(personKey, classId, date);
    if (!l || l.days.length < 2) return null;
    const d = l.days[l.days.length - 2];
    return { pct: log(personKey)[d].marks[classId], date: d };
  }

  /* ---------------------------------------------------------------
     Snapshot — the state of every class right now
     --------------------------------------------------------------- */
  function snapshot(personKey, date) {
    const list = classes(personKey);
    const rows = list.map(function (c) {
      const l = latest(personKey, c.id, date);
      const p = previous(personKey, c.id, date);
      const pct = l ? l.pct : null;
      const delta = (l && p) ? Math.round((l.pct - p.pct) * 10) / 10 : null;
      const target = c.target || TARGET;
      return {
        id: c.id, name: c.name, target: target,
        pct: pct, at: l ? l.date : null, delta: delta,
        band: pct == null ? null : band(pct),
        ok: pct == null ? null : pct >= target,
        gap: pct == null ? null : Math.round((target - pct) * 10) / 10,
        stale: l ? N.daysBetween(l.date, date) : null,
        entries: l ? l.days.length : 0
      };
    });
    const known = rows.filter((r) => r.pct != null);
    const avg = known.length ? known.reduce((s, r) => s + r.pct, 0) / known.length : null;
    const below = known.filter((r) => !r.ok);
    return {
      date: date, rows: rows, known: known.length, total: rows.length,
      average: avg == null ? null : Math.round(avg * 10) / 10,
      below: below, allClear: known.length > 0 && below.length === 0,
      worst: below.length ? below.slice().sort((a, b) => a.pct - b.pct)[0] : null,
      unanswered: rows.filter((r) => r.pct == null)
    };
  }

  /* ---------------------------------------------------------------
     The daily ask and the streak
     --------------------------------------------------------------- */
  function answered(personKey, date) {
    const e = log(personKey)[date];
    if (!e) return false;
    return !!(e.noChange || (e.marks && Object.keys(e.marks).length));
  }

  /** Consecutive answered days ending today, or ending yesterday if today
      has not been answered yet — so an unanswered morning does not read as
      a broken streak before the day is over. */
  function streak(personKey, date) {
    let d = answered(personKey, date) ? date : N.addDays(date, -1);
    let n = 0;
    while (answered(personKey, d) && n < 2000) { n++; d = N.addDays(d, -1); }
    return n;
  }

  function best(personKey) {
    const days = Object.keys(log(personKey)).filter((d) => answered(personKey, d)).sort();
    let run = 0, top = 0, prev = null;
    days.forEach(function (d) {
      run = (prev && N.addDays(prev, 1) === d) ? run + 1 : 1;
      if (run > top) top = run;
      prev = d;
    });
    return top;
  }

  /** Seven dots for the week, like the gym streak row. */
  function week(personKey, date) {
    const out = [];
    for (let i = 6; i >= 0; i--) {
      const d = N.addDays(date, -i);
      out.push({ date: d, on: answered(personKey, d), today: d === date });
    }
    return out;
  }

  const isCheckDay = (date) => new Date(date + 'T12:00:00').getDay() === CHECK_DAY;

  function nextCheck(date) {
    let d = date;
    for (let i = 0; i < 8; i++) { if (isCheckDay(d)) return d; d = N.addDays(d, 1); }
    return date;
  }

  function daysToCheck(date) { return N.daysBetween(date, nextCheck(date)); }

  /* ---------------------------------------------------------------
     The Sunday check — what Danil and Towne read together
     --------------------------------------------------------------- */
  /** On Sunday this is the week being checked. On any other day it is the
      trailing seven days ending today, so the countdown card cannot say
      "0 of the last 7 days answered" on a day she has just answered. */
  function weekCheck(personKey, date) {
    const end = date;
    const start = N.addDays(end, -6);
    const snap = snapshot(personKey, end);
    let answeredDays = 0, newMarks = 0;
    for (let i = 0; i < 7; i++) {
      const d = N.addDays(start, i);
      if (answered(personKey, d)) answeredDays++;
      const e = log(personKey)[d];
      if (e && e.marks) newMarks += Object.keys(e.marks).length;
    }
    /* movement over the week, per class */
    const moved = snap.rows.map(function (r) {
      const before = latest(personKey, r.id, N.addDays(start, -1));
      if (!before || r.pct == null) return { id: r.id, name: r.name, delta: null, pct: r.pct };
      return { id: r.id, name: r.name, delta: Math.round((r.pct - before.pct) * 10) / 10, pct: r.pct };
    });
    return {
      start: start, end: end, snapshot: snap,
      answeredDays: answeredDays, newMarks: newMarks,
      moved: moved,
      up: moved.filter((m) => m.delta != null && m.delta > 0),
      down: moved.filter((m) => m.delta != null && m.delta < 0),
      verdict: verdictFor(snap, answeredDays)
    };
  }

  function verdictFor(snap, answeredDays) {
    if (!snap.known) {
      return { key: 'nodata', tone: 'neutral',
        head: 'No grades in yet this week',
        body: 'Nothing to check against. Put in whatever you know, even if it is one class and even if it is a guess from memory — one real number beats seven blank days.' };
    }
    if (snap.allClear && answeredDays >= 5) {
      return { key: 'clear', tone: 'good',
        head: 'Every class above 80, and you kept it answered all week',
        body: 'This is exactly what the rule was for. Nothing to fix, nothing to explain to anyone. Go and enjoy the check-in for once.' };
    }
    if (snap.allClear) {
      return { key: 'clear_thin', tone: 'good',
        head: 'Every class above 80',
        body: 'The grades are where they need to be. The only soft spot is how often you answered the daily ask — more days answered means the Sunday check is a formality instead of a reconstruction.' };
    }
    if (snap.below.length === 1) {
      const b = snap.below[0];
      return { key: 'one_below', tone: 'warning',
        head: b.name + ' is at ' + b.pct + '%, which is ' + b.gap + ' under',
        body: 'One class. That is a fixable, specific, boring problem and not a referendum on you. Everything else is holding. The plan below is for that one class only.' };
    }
    return { key: 'several', tone: 'serious',
      head: snap.below.length + ' classes under 80',
      body: 'This is the honest version: more than one is slipping, and spreading yourself across all of them is how none of them move. Pick the lowest one, give it this week, and hold the rest steady. The plan below starts with ' +
        (snap.worst ? snap.worst.name : 'the lowest one') + '.' };
  }

  /* ---------------------------------------------------------------
     Getting back on track — specific, not a pep talk
     --------------------------------------------------------------- */
  function plan(row) {
    if (!row || row.pct == null || row.ok) return null;
    const gap = row.gap;
    const steps = [];
    if (gap <= 3) {
      steps.push('You are ' + gap + ' points out. That is usually one assignment, or one late thing turned in.');
      steps.push('Check the gradebook for anything showing as a zero or a missing submission. A single zero does more damage than a bad test, and it is the easiest thing in the world to fix.');
      steps.push('Ask about one specific assignment rather than the whole grade. "Is there anything I can still submit from the unit I did worst on?" gets an answer. "How do I raise my grade?" usually does not.');
    } else if (gap <= 8) {
      steps.push('You are ' + gap + ' points out, so one assignment will not do it on its own — you need a couple of good scores and nothing new going missing.');
      steps.push('Email the professor this week. Not an apology, just: here is where I am, here is what I am doing about it, is there anything I should prioritise. They answer that email.');
      steps.push('Find the single topic you are weakest on and spend three study blocks on only that. Spreading the time evenly is how nothing improves.');
      steps.push('Turn in everything on time from here, even badly. A late-but-complete beats a perfect-and-missing every single time.');
    } else {
      steps.push('You are ' + gap + ' points out, and that is a real gap — pretending otherwise would not help you.');
      steps.push('Go to office hours this week. In person. Once. It is the highest-value hour available to you and almost nobody uses it.');
      steps.push('Ask directly what is still possible: can anything be retaken, resubmitted, or made up. Ask early in the term rather than late, because the answer changes.');
      steps.push('Then pick this one class and give it your study time this week, and let the ones already above 80 just coast. Holding steady is allowed.');
      steps.push('If the honest answer is that the grade cannot get back over 80 this term, that is worth knowing now, and worth telling Danil on Sunday rather than in April.');
    }
    return { name: row.name, gap: gap, steps: steps };
  }

  /* How many study blocks the app should put in her week. */
  function studyBlocks(personKey, date) {
    const snap = snapshot(personKey, date);
    if (!snap.below.length) return { n: 0, why: '' };
    const worst = snap.worst;
    const n = Math.min(5, 2 + snap.below.length);
    return {
      n: n, subject: worst ? worst.name : null,
      why: n + ' study blocks this week, most of them on ' + (worst ? worst.name : 'the lowest class') +
        '. They sit around the gym, not instead of it — 30 minutes at home beats skipping both.'
    };
  }

  /* ---------------------------------------------------------------
     The encouraging line — kind, and never fake
     --------------------------------------------------------------- */
  const PRAISE = [
    'You said you would keep them above 80 and you are keeping them above 80. That is just quietly doing what you said, which is the whole thing.',
    'All of them above the line. Baby that is not luck, that is you being organised about something hard.',
    'Nothing below 80 anywhere. Go and have a day that is not about this.',
    'This is what it looks like when it is handled. Nothing needed from you today.',
    'Above the line in everything. You are so much more on top of this than you give yourself credit for.'
  ];

  function encourage(personKey, date) {
    const snap = snapshot(personKey, date);
    const st = streak(personKey, date);
    if (!snap.known) {
      return 'Nothing in yet. Put in one class, even roughly — the app only gets useful once it has something real to look at.';
    }
    if (snap.allClear) {
      return PRAISE[N.dayNumber(date) % PRAISE.length] +
        (st >= 3 ? ' And ' + st + ' days straight of answering the ask.' : '');
    }
    const b = snap.worst;
    return b.name + ' is ' + b.gap + ' under, and everything else is fine. One class, one fix. ' +
      'This is not a you problem, it is a this-class problem, and those get solved.';
  }

  return {
    TARGET, CHECK_DAY, BANDS, band,
    classes, log, latest, previous, snapshot,
    answered, streak, best, week,
    isCheckDay, nextCheck, daysToCheck, weekCheck, verdictFor,
    plan, studyBlocks, encourage
  };
})();
