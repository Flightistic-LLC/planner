/* ===========================================================================
   reels.js — what the reels actually say.

   The engine is in reel.js. This file builds the slides:

     · dailyReel()   — once each new day: streak, honest result, today's plan,
                       food, grades, what the other one did, and the letter
     · welcomeReel() — once, ever: who built this and why, how the plan works,
                       the data it is built on, and the first three days

   Two deliberate choices about the letters:

   The letter number is the number of days she has shown up in total, not her
   current streak. Missing a day costs her the flame count, which is what a
   streak is for — it does not cost her her place in the letters. Taking 30
   written letters away from someone for having a bad Tuesday would be a
   strange way to encourage them.

   And everything the reel says about her weight comes from the same coach
   that the Today tab uses. The reel is a nicer way to read the truth, not a
   softer version of it.
   =========================================================================== */
window.FIT = window.FIT || {};
FIT.REELS = (function () {
  'use strict';
  const S = FIT.STORE, R = FIT.REEL, C = FIT.COACH, N = FIT.NUTRITION,
        G = FIT.GRADES, L = FIT.LETTERS, P = FIT.PROGRAM;
  const esc = R.esc;
  const n1 = (v) => (Math.round(v * 10) / 10).toFixed(1);
  const kk = (v) => Math.round(v || 0).toLocaleString();
  const mins = (m) => { const hh = Math.floor(m / 60), r = Math.round(m % 60); return hh && r ? hh + 'h ' + r + 'm' : hh ? hh + 'h' : r + 'm'; };

  /* ======================================================================
     Showing up — presence, streak, and which letter she is on
     ====================================================================== */
  function present(personKey, date) {
    const d = S.state.data[personKey];
    const rec = (d.days || {})[date];
    if (rec && (rec.w > 0 || (rec.workout && rec.workout.done) ||
        (rec.meals && Object.keys(rec.meals).length) ||
        (rec.diary && Object.keys(rec.diary).some((m) => (rec.diary[m] || []).length)))) return true;
    return G.answered(personKey, date);
  }

  function showStreak(personKey, date) {
    let d = present(personKey, date) ? date : N.addDays(date, -1);
    let n = 0;
    while (present(personKey, d) && n < 2000) { n++; d = N.addDays(d, -1); }
    return n;
  }

  function daysPresent(personKey) {
    const d = S.state.data[personKey];
    const seen = {};
    Object.keys(d.days || {}).forEach(function (k) { if (present(personKey, k)) seen[k] = 1; });
    Object.keys(d.grades || {}).forEach(function (k) { if (G.answered(personKey, k)) seen[k] = 1; });
    return Object.keys(seen).length;
  }

  /** 1-365, wrapping, and never going backwards when a streak breaks. */
  function letterDay(personKey, date) {
    const n = Math.max(1, daysPresent(personKey) + (present(personKey, date) ? 0 : 1));
    return ((n - 1) % 365) + 1;
  }

  /* ======================================================================
     The data the gym passages in a letter are written against
     ====================================================================== */
  function letterCtx(personKey, date) {
    const d = S.state.data[personKey];
    const prof = d.profile;
    const cur = S.latestWeight(personKey, date) || prof.startWeight;
    const lost = Math.max(0, prof.startWeight - cur);
    const span = Math.max(1, prof.startWeight - prof.goalWeight);
    let gymDays = 0, minutes = 0, cardio = 0;
    Object.keys(d.days || {}).forEach(function (k) {
      const w = (d.days[k] || {}).workout;
      if (w && w.done) { gymDays++; minutes += w.minutes || 0; cardio += w.cardio || 0; }
    });
    const logged = Object.keys(d.days || {}).filter(function (k) { return present(personKey, k); }).length;
    const weeksIn = Math.max(1, Math.round(Math.max(1, N.daysBetween(prof.startDate || date, date)) / 7));

    /* a lift that actually went up, if there is one */
    let liftNote = null;
    const lifts = d.lifts || {};
    Object.keys(lifts).forEach(function (id) {
      const l = lifts[id];
      if (liftNote || !l || !l.first || !(l.w > l.first)) return;
      const ex = FIT.EX.byId[id];
      if (ex) liftNote = 'your ' + ex.name.toLowerCase() + ' went from ' + l.first + ' to ' + l.w + ' lb.';
    });

    return {
      name: S.DISPLAY[personKey], day: letterDay(personKey, date),
      startW: prof.startWeight, curW: cur, goalW: prof.goalWeight,
      lost: lost, toGo: Math.max(0, cur - prof.goalWeight),
      pct: Math.max(0, Math.min(100, Math.round(lost / span * 100))),
      gymDays: gymDays, minutes: minutes, hours: Math.round(minutes / 60),
      cardioMin: cardio, loggedDays: logged, weeksIn: weeksIn, liftNote: liftNote
    };
  }

  /* ======================================================================
     Slides
     ====================================================================== */
  function streakSlide(v, date) {
    const n = showStreak(v.key, date);
    const gs = G.classes(v.key).length ? G.streak(v.key, date) : null;
    const total = daysPresent(v.key);
    const first = n <= 1 && total <= 1;
    return {
      kicker: 'Streak', theme: 'fire', aria: 'Your streak', hold: 4200,
      html:
        R.flames(n) +
        '<div class="rstack">' +
          '<div class="rlabel">' + (first ? 'Day' : 'Day') + '</div>' +
          R.num(Math.max(1, n)) +
          '<div class="rsub">' + (first
            ? 'in a row. This is the first one.'
            : 'in a row showing up.') + '</div>' +
          (gs != null ? '<div class="rchips"><span class="rchip">' + gs + '-day grade streak</span>' +
            (total > n ? '<span class="rchip">' + total + ' days in total</span>' : '') + '</div>'
            : (total > n ? '<div class="rchips"><span class="rchip">' + total + ' days in total</span></div>' : '')) +
        '</div>'
    };
  }

  function weightSlide(v, date, sum) {
    const rec = v.rec;
    if (!(rec.w > 0)) {
      return {
        kicker: 'Weigh-in', theme: 'ask', aria: 'Weigh in', hold: 0,
        html: '<div class="rstack">' +
          '<div class="ricon">' + FIT.UI.h.ICON.scale + '</div>' +
          '<h2 class="rtitle">Today’s weight first</h2>' +
          '<p class="rtext">Everything else in here is built on it — the verdict, the plan, the food. ' +
          'One number and five seconds.</p>' +
          '<p class="rfine">Whatever it says is fine. One morning is noise, and the app only ever judges the seven-day average.</p>' +
          '</div>',
        cta: 'Go and weigh in', ctaAct: 'goto', ctaTab: 'today'
      };
    }
    const tr = sum.trend;
    const vd = sum.verdict;
    /* the 7-day average against the week before it — never this morning
       against yesterday morning, which is mostly water and would lie */
    const delta = (tr && tr.avg7 != null && tr.prev7 != null) ? tr.avg7 - tr.prev7 : null;
    const line = (vd.wins && vd.wins[0]) || (vd.reasons && vd.reasons[0]) || '';
    return {
      kicker: 'Where you are',
      theme: vd.tone === 'good' ? 'win' : (vd.tone === 'serious' || vd.tone === 'warning') ? 'warn' : 'plain',
      aria: 'Your weight', hold: 8000,
      html: '<div class="rstack">' +
        '<div class="rlabel">This morning</div>' +
        R.num(rec.w, { dp: 1, post: ' lb' }) +
        (delta != null
          ? '<div class="rsub ' + (delta < -0.05 ? 'good' : delta > 0.05 ? 'warn' : '') + '">' +
            (delta < -0.05 ? '↓ ' + n1(Math.abs(delta)) + ' lb on the 7-day average'
             : delta > 0.05 ? '↑ ' + n1(delta) + ' lb on the 7-day average'
             : 'the 7-day average has not moved') + '</div>'
          : '<div class="rsub">still building up the 7-day average</div>') +
        '<div class="rbadge' + (vd.tone === 'good' ? '' : ' warn') + '">' + esc(vd.label) + '</div>' +
        (line ? '<p class="rtext">' + esc(line) + '</p>' : '') +
        (tr && tr.rate7 != null
          ? '<p class="rfine">About ' + n1(Math.abs(tr.rate7)) + ' lb a week ' +
            (tr.rate7 < 0 ? 'down' : 'up') + ' at the current rate. CDC calls 1–2 lb a week the sustainable band.</p>'
          : '') +
        '</div>'
    };
  }

  function progressSlide(v) {
    const prof = v.profile;
    const cur = v.latest || prof.startWeight;
    const span = Math.max(1, prof.startWeight - prof.goalWeight);
    const lost = Math.max(0, prof.startWeight - cur);
    const pct = Math.max(0, Math.min(100, Math.round(lost / span * 100)));
    if (lost < 0.4) return null;
    return {
      kicker: 'The whole picture', theme: 'win', aria: 'Progress to goal', hold: 5500,
      html: '<div class="rstack">' +
        '<div class="rring" style="--pct:' + pct + '"><span>' + R.num(pct, { post: '%' }) + '</span></div>' +
        '<div class="rsub">of the way from ' + prof.startWeight + ' to ' + prof.goalWeight + '</div>' +
        '<div class="rchips">' +
          '<span class="rchip">' + n1(lost) + ' lb down</span>' +
          '<span class="rchip">' + n1(Math.max(0, cur - prof.goalWeight)) + ' lb to go</span>' +
        '</div>' +
        '</div>'
    };
  }

  function workoutSlide(v) {
    const s = v.session;
    const done = !!(v.rec.workout && v.rec.workout.done);
    if (s.home) {
      return {
        kicker: 'Today', theme: 'home', aria: 'Today at home', hold: 8000,
        html: '<div class="rstack">' +
          '<div class="rbadge">No gym today · on purpose</div>' +
          '<h2 class="rtitle">' + esc(s.homePlan) + '</h2>' +
          '<p class="rtext">' + esc(s.homeSummary) + '</p>' +
          '<div class="rlist">' + s.blocks.map(function (b) {
            return '<div class="rrow"><span class="t">' + esc(b.title) + '</span><span class="m">' + b.minutes + ' min</span></div>';
          }).join('') + '</div>' +
          '<p class="rfine">' + esc(s.why.after) + '</p>' +
          '</div>',
        cta: done ? 'Already done — nice' : 'See the 30 minutes', ctaAct: 'goto', ctaTab: 'today'
      };
    }
    if (s.kind === 'rest') {
      return {
        kicker: 'Today', theme: 'rest', aria: 'Rest day', hold: 5000,
        html: '<div class="rstack"><div class="rbadge">Rest day</div>' +
          '<h2 class="rtitle">Nothing, and that is the plan</h2>' +
          '<p class="rtext">' + esc(s.reason || 'Your body builds on the rest day, not in the gym.') + '</p>' +
          '<p class="rfine">A 20–30 minute easy walk is fine if sitting still drives you mad.</p></div>'
      };
    }
    const lift = s.blocks.find((b) => b.kind === 'strength');
    return {
      kicker: 'Today', theme: 'plan', aria: 'Today in the gym', hold: 7000,
      html: '<div class="rstack">' +
        '<div class="rbadge">' + mins(s.totalMinutes) + ' · ~' + kk(s.estKcal) + ' kcal</div>' +
        '<h2 class="rtitle">' + esc(s.focusLabel) + '</h2>' +
        '<div class="rchips">' +
          '<span class="rchip">' + s.cardioMinutes + ' min cardio</span>' +
          '<span class="rchip">' + s.strengthMinutes + ' min lifting</span>' +
          '<span class="rchip">' + s.itemCount + ' exercises</span>' +
        '</div>' +
        (lift && lift.items && lift.items.length
          ? '<div class="rlist">' + lift.items.slice(0, 5).map(function (it) {
              return '<div class="rrow"><span class="t">' + esc(it.name) + '</span><span class="m">' +
                it.sets + '×' + esc(it.reps) + '</span></div>';
            }).join('') + '</div>'
          : '') +
        (done ? '<p class="rfine">Already marked done today.</p>' : '') +
        '</div>',
      cta: done ? 'Good. What else?' : 'Open today', ctaAct: 'goto', ctaTab: 'today'
    };
  }

  function foodSlide(v) {
    if (!v.tgt.ok || !v.meals) return null;
    const b = FIT.LOG.budget(FIT.UI.h.ui.date);
    const names = ['b', 'l', 'd'].map(function (m) {
      const pick = v.meals[m];
      return pick ? { m: m, label: FIT.LOG.MEAL_LABEL[m], name: pick.label || pick.name, kcal: pick.kcal } : null;
    }).filter(Boolean);
    const mg = FIT.LOG.macroGoals(v.tgt, v.profile);
    return {
      kicker: 'Food', theme: 'food', aria: 'Food today', hold: 7000,
      html: '<div class="rstack">' +
        '<div class="rlabel">Calories ' + (b.over ? 'over' : 'left') + ' today</div>' +
        R.num(Math.abs(b.remaining)) +
        '<div class="rsub">' + kk(b.goal) + ' goal − ' + kk(b.eaten) + ' eaten' +
          (b.exercise ? ' + ' + kk(b.exercise) + ' from extra exercise' : '') + '</div>' +
        '<div class="rlist">' + names.map(function (x) {
          return '<div class="rrow"><span class="t">' + esc(x.label) + ' · ' + esc(x.name) + '</span>' +
            '<span class="m">' + kk(x.kcal) + '</span></div>';
        }).join('') + '</div>' +
        (mg ? '<p class="rfine">' + Math.round(b.totals.p || 0) + ' g of ' + Math.round(mg.p) +
          ' g protein so far today.</p>' : '') +
        '</div>',
      cta: 'Open the diary', ctaAct: 'goto', ctaTab: 'diary'
    };
  }

  function gradeSlide(v, date) {
    if (!G.classes(v.key).length) return null;
    const snap = G.snapshot(v.key, date);
    const answered = G.answered(v.key, date);
    const toCheck = G.daysToCheck(date);
    if (answered && snap.allClear) {
      return {
        kicker: 'School', theme: 'win', aria: 'Grades', hold: 4500,
        html: '<div class="rstack"><div class="ricon">' + FIT.UI.h.ICON.school + '</div>' +
          '<h2 class="rtitle">Every class above 80</h2>' +
          '<p class="rtext">' + esc(G.encourage(v.key, date)) + '</p>' +
          '<div class="rchips"><span class="rchip">average ' + (snap.average == null ? '—' : snap.average + '%') + '</span>' +
          '<span class="rchip">' + G.streak(v.key, date) + '-day grade streak</span></div></div>'
      };
    }
    if (snap.below.length) {
      const w = snap.worst;
      return {
        kicker: 'School', theme: 'warn', aria: 'Grades', hold: 8000,
        html: '<div class="rstack">' +
          '<div class="rbadge warn">' + snap.below.length + ' under 80</div>' +
          '<h2 class="rtitle">' + esc(w.name) + ' is at ' + w.pct + '%</h2>' +
          '<p class="rtext">' + w.gap + ' under the line, and ' +
            (snap.below.length === 1 ? 'everything else is holding. One class, one fix.' :
             'the other ' + (snap.below.length - 1) + ' can hold steady while you give this one the week.') +
          '</p>' +
          '<p class="rfine">Grade check with Danil ' + (toCheck === 0 ? 'today' : toCheck === 1 ? 'tomorrow' : 'in ' + toCheck + ' days') + '.</p>' +
          '</div>',
        cta: 'See the plan', ctaAct: 'goto', ctaTab: 'school'
      };
    }
    return {
      kicker: 'School', theme: 'ask', aria: 'Grades', hold: 0,
      html: '<div class="rstack"><div class="ricon">' + FIT.UI.h.ICON.school + '</div>' +
        '<h2 class="rtitle">Anything move today?</h2>' +
        '<p class="rtext">One tap keeps the grade streak, even if the honest answer is nothing changed. ' +
        'It is not cheating — it is the point.</p>' +
        '<p class="rfine">Grade check with Danil ' + (toCheck === 0 ? 'today' : toCheck === 1 ? 'tomorrow' : 'in ' + toCheck + ' days') + '.</p></div>',
      cta: 'Answer it', ctaAct: 'goto', ctaTab: 'school'
    };
  }

  function partnerSlide(v, date) {
    const pk = S.partnerKey();
    const name = S.DISPLAY[pk];
    const pv = S.view(date, pk);
    const theirStreak = showStreak(pk, date);
    const did = !!(pv.rec.workout && pv.rec.workout.done);
    const weighed = pv.rec.w > 0;
    return {
      kicker: 'Them', theme: 'plain', aria: name + ' today', hold: 5000,
      html: '<div class="rstack">' +
        '<div class="rlabel">' + esc(name) + ' today</div>' +
        '<div class="rpair">' +
          '<div class="rp"><span class="k">Weighed in</span><span class="v ' + (weighed ? 'good' : 'warn') + '">' +
            (weighed ? n1(pv.rec.w) + ' lb' : 'not yet') + '</span></div>' +
          '<div class="rp"><span class="k">Workout</span><span class="v ' + (did ? 'good' : 'warn') + '">' +
            (did ? 'done' : 'not yet') + '</span></div>' +
          '<div class="rp"><span class="k">Streak</span><span class="v">' + theirStreak + ' day' + (theirStreak === 1 ? '' : 's') + '</span></div>' +
        '</div>' +
        '<p class="rfine">You both see this. It is for keeping each other honest, not for scoring points.</p>' +
        '</div>',
      cta: 'See everything', ctaAct: 'goto', ctaTab: 'us'
    };
  }

  function letterSlide(v, date) {
    if (v.key !== 'towne') return null;
    const ctx = letterCtx(v.key, date);
    const letter = L.letterFor(ctx.day, ctx);
    const read = !!(v.data.letters || {})[letter.day];
    return {
      kicker: 'From Danil', theme: 'love', aria: 'A letter from Danil', hold: 0,
      html: '<div class="rletter">' +
        (letter.milestone ? R.confetti(30) : '') +
        '<div class="rseal">' + FIT.UI.h.ICON.heart + '</div>' +
        '<div class="rlabel">Letter ' + letter.day + ' of 365' + (letter.milestone ? ' · one he wrote for this exact day' : '') + '</div>' +
        '<h2 class="rtitle">' + esc(letter.title) + '</h2>' +
        '<div class="rprose">' + letter.paras.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') +
          (letter.ps ? '<p class="ps">' + esc(letter.ps) + '</p>' : '') +
        '</div>' +
        '</div>',
      after: function () { if (!read) S.markLetterRead(letter.day); },
      cta: 'Keep it', ctaAct: 'next'
    };
  }


  /* ======================================================================
     The walkthrough — once, ever, the first time she opens it

     Everything claimed here is traceable to the source named on the slide.
     Where the evidence is thinner than the point being made, the slide says
     so out loud rather than borrowing authority it has not got.
     ====================================================================== */
  function slide(o) { return Object.assign({ hold: 0 }, o); }

  function welcomeReel(personKey) {
    const you = S.DISPLAY[personKey];
    const other = S.DISPLAY[S.partnerKey()];
    const d = S.state.data[personKey];
    const prof = d.profile;
    const isTowne = personKey === 'towne';
    const ICON = FIT.UI.h.ICON;
    const out = [];

    out.push(slide({
      kicker: 'Hi', theme: 'love', aria: 'Welcome',
      html: R.confetti(34) +
        '<div class="rstack">' +
          '<div class="rseal big">' + ICON.heart + '</div>' +
          '<h1 class="rhero">' + esc(isTowne ? 'Hi Towne' : 'Hi Danil') + '</h1>' +
          '<p class="rtext lead">' + (isTowne
            ? 'Danil built this for the two of you. Not as a hint, and not because anything is wrong with you — ' +
              'because you said what you wanted for yourself, and he would rather help you get it than watch you ' +
              'use some app that is mean to you about it.'
            : 'This is yours and Towne’s. Same rules, same honest numbers, both ways.') + '</p>' +
        '</div>',
      cta: 'Show me'
    }));

    if (isTowne) {
      out.push(slide({
        kicker: 'First, the important bit', theme: 'love', aria: 'From Danil',
        html: '<div class="rstack">' +
          '<h2 class="rtitle">You are the most beautiful girl in the world</h2>' +
          '<p class="rtext">Right now. At 140. At 120. At any number this app ever shows you. Danil wanted that ' +
          'said before a single statistic, because the number in here is <b>your</b> goal and not his opinion of you.</p>' +
          '<p class="rtext">He is in it too — his own weight, his own workouts, his own missed days, all visible ' +
          'to you. And there is a letter from him waiting for you every single day you show up. 365 of them.</p>' +
          '<p class="rfine">That is the last soft slide for a bit. The next few are the actual plan, and they are honest.</p>' +
          '</div>',
        cta: 'Okay, the plan'
      }));
    }

    out.push(slide({
      kicker: 'Where the plan comes from', theme: 'data', aria: 'The data behind the plan',
      html: '<div class="rstack">' +
        '<div class="ricon">' + ICON.book + '</div>' +
        '<h2 class="rtitle">Built on US government health guidance, not somebody’s opinion</h2>' +
        '<div class="rlist">' +
          '<div class="rrow"><span class="t">150 min a week of moderate cardio, plus 2 strength days</span><span class="m">HHS</span></div>' +
          '<div class="rrow"><span class="t">1–2 lb a week is the sustainable loss rate</span><span class="m">CDC</span></div>' +
          '<div class="rrow"><span class="t">500–1,000 kcal a day deficit, and no lower than 1,200</span><span class="m">CDC</span></div>' +
          '<div class="rrow"><span class="t">Calories burned per activity, scaled to bodyweight</span><span class="m">CDC</span></div>' +
          '<div class="rrow"><span class="t">Food values per 100 g</span><span class="m">USDA</span></div>' +
        '</div>' +
        '<p class="rfine">Every number in this app traces back to one of those, and the Progress tab lists its sources. ' +
        'Where something is an estimate, it is labelled as an estimate.</p>' +
        '</div>',
      cta: 'And the gym?'
    }));

    out.push(slide({
      kicker: 'The part everyone gets wrong', theme: 'warn', aria: 'Why we are not rushing',
      html: '<div class="rstack">' +
        '<div class="rbig">' + R.num(3) + '<span class="unit">months</span></div>' +
        '<h2 class="rtitle sm">is how long most people last</h2>' +
        '<p class="rtext">In the biggest trials run on people starting an exercise programme, most of the dropouts ' +
        'happen before two to three months. And the reason they give most often is not pain, and not that it stopped ' +
        'working — it is <b>not having the time</b>.</p>' +
        '<p class="rtext">So the thing most likely to end this is not a workout being too easy. It is an hour in the ' +
        'gym plus travel not fitting into a real week.</p>' +
        '<p class="rfine">Source: STRRIDE and related exercise-adherence research.</p>' +
        '</div>',
      cta: 'So what do we do'
    }));

    out.push(slide({
      kicker: 'Which is why', theme: 'data', aria: 'Build up gradually',
      html: '<div class="rstack">' +
        '<h2 class="rtitle">We build up. We do not jump in.</h2>' +
        '<p class="rtext">The US Department of Health and Human Services guidelines say it plainly: increase activity ' +
        '<b>gradually</b>, over weeks and months. Start lower, add time before you add intensity. Going from nothing to ' +
        'an hour a day is the exact thing they tell beginners not to do, because it is how people end up hurt, ' +
        'wrecked, or sore enough to stop.</p>' +
        '<div class="rbanner honest"><b>And the honest caveat.</b> There is no study that proves hard training by ' +
        'itself destroys motivation. What the research actually shows is narrower: higher intensity tends to go with ' +
        'somewhat worse adherence, the guidelines want a gradual ramp, and people quit over time. All three point the ' +
        'same way — but this app is not going to tell you a study says something it does not.</div>' +
        '</div>',
      cta: 'Got it'
    }));

    if (isTowne) {
      const plans = ['2026-12-11', '2026-12-12', '2026-12-13'].map(function (dt) {
        const pl = P.homeDayFor('towne', dt);
        return { dt: dt, label: pl ? pl.label : null };
      }).filter(function (x) { return x.label; });

      if (plans.length) {
        out.push(slide({
          kicker: 'So, this weekend', theme: 'home', aria: 'This weekend',
          html: '<div class="rstack">' +
            '<div class="rbadge">Friday, Saturday, Sunday</div>' +
            '<h2 class="rtitle">No gym. At home, 30 minutes a day.</h2>' +
            '<div class="rlist">' + plans.map(function (x) {
              return '<div class="rrow"><span class="t">' + esc(FIT.UI.h.shortDate(x.dt)) + ' · ' + esc(x.label) +
                '</span><span class="m">30 min</span></div>';
            }).join('') + '</div>' +
            '<p class="rtext">Danil set these three days deliberately, and the app will not let you swap them for a ' +
            'gym session — a 3-hour budget will not override them either. Each one is a named workout you can do ' +
            'in your room, and the Today tab spells out every movement.</p>' +
            '<p class="rfine">Three gym trips this weekend would cost about five hours with travel. Three of these cost 90 minutes total.</p>' +
            '</div>',
          cta: 'Why this weekend specifically'
        }));

        out.push(slide({
          kicker: 'Because', theme: 'school', aria: 'Midterms first',
          html: '<div class="rstack">' +
            '<div class="ricon">' + ICON.school + '</div>' +
            '<h2 class="rtitle">This weekend is midterms, not the gym</h2>' +
            '<p class="rtext">Grades come first. The rule is every class at <b>80 or above</b>, and there is a grade ' +
            'check with Danil every Sunday.</p>' +
            '<p class="rtext">So the app will ask you once a day whether anything moved. It <b>asks</b> — it never ' +
            'blocks you and never forces it. And "nothing changed today" is a real answer that keeps your streak, so a ' +
            'quiet day costs you one tap and nothing else.</p>' +
            '<p class="rfine">The point is that a slipping grade gets noticed in week two while it is still fixable, instead of in week nine when it is not.</p>' +
            '</div>',
          cta: 'What happens if one slips'
        }));

        out.push(slide({
          kicker: 'If a grade slips', theme: 'plain', aria: 'If a grade slips',
          html: '<div class="rstack">' +
            '<h2 class="rtitle">You get a plan, not a telling-off</h2>' +
            '<p class="rtext">When a class goes under 80, the School tab says so plainly — and then gives you the ' +
            'boring list that actually moves a grade. Check for a missing submission. Email the professor this week. ' +
            'Pick your weakest topic and give it three study blocks instead of spreading time evenly. Office hours, once, in person.</p>' +
            '<p class="rtext">And it tells you to let the classes already above 80 coast while you fix the one that is not. ' +
            'Holding steady is allowed.</p>' +
            '<p class="rfine">There is a grade streak too, with its own flame count. Same idea as the gym one.</p>' +
            '</div>',
          cta: 'Show me the rest'
        }));
      }
    }

    out.push(slide({
      kicker: 'Every day', theme: 'plan', aria: 'How a day works',
      html: '<div class="rstack">' +
        '<h2 class="rtitle">How a day actually works</h2>' +
        '<div class="rlist">' +
          '<div class="rrow"><span class="t"><b>1.</b> Weigh in</span><span class="m">5 sec</span></div>' +
          '<div class="rrow"><span class="t"><b>2.</b> Read the verdict — honest either way</span><span class="m">Today</span></div>' +
          '<div class="rrow"><span class="t"><b>3.</b> Do the session the app built for your time</span><span class="m">Today</span></div>' +
          '<div class="rrow"><span class="t"><b>4.</b> Tick off breakfast, lunch, dinner</span><span class="m">Diary</span></div>' +
          '<div class="rrow"><span class="t"><b>5.</b> Answer the grade ask</span><span class="m">School</span></div>' +
        '</div>' +
        '<p class="rfine">The summary stays locked until the weight is in, because every other number on the screen depends on it.</p>' +
        '</div>',
      cta: 'And the gym plan?'
    }));

    out.push(slide({
      kicker: 'The gym', theme: 'plan', aria: 'The gym plan',
      html: '<div class="rstack">' +
        '<h2 class="rtitle">30+ minutes of cardio, then one focus</h2>' +
        '<p class="rtext">Chest and triceps, back and biceps, legs and glutes, shoulders and arms, core, full body, and ' +
        'an easy recovery day. Abs get trained most days, because you both said you want them.</p>' +
        '<p class="rtext">Tell it how long you have — anything from an hour to three — and the whole session is ' +
        '<b>rebuilt</b>, not stretched: more exercises, split cardio, a mobility block, an abs finisher. And every ' +
        'fourth week there is a proper full rest day.</p>' +
        '<p class="rfine">Cardio comes after lifting on purpose. Doing it first costs you strength on the bar.</p>' +
        '</div>',
      cta: 'Food next'
    }));

    out.push(slide({
      kicker: 'Food', theme: 'food', aria: 'Food',
      html: '<div class="rstack">' +
        '<h2 class="rtitle">' + (isTowne ? 'Your food. Nothing else.' : 'Everything is on the table') + '</h2>' +
        (isTowne
          ? '<p class="rtext">Chicken nuggets, fries, rice and beans, your Banza pasta and rice, your granola, your ' +
            'Chobani Flip, your vanilla yogurt, Alani. All in, all planned around. Nothing got added to your list ' +
            'that you did not pick.</p>' +
            '<p class="rtext">There is no salmon in here. There is no kale. An app that told you to eat things you hate ' +
            'is an app you would open once.</p>'
          : '<p class="rtext">Steak, chicken, rice, eggs, the lot — your list is the whole catalogue, built to hit ' +
            'protein high enough for a recomp.</p>') +
        '<div class="rlist">' +
          '<div class="rrow"><span class="t">Scan a barcode and it fills itself in</span><span class="m">Diary</span></div>' +
          '<div class="rrow"><span class="t">Photograph a plate for an estimate</span><span class="m">Diary</span></div>' +
          '<div class="rrow"><span class="t">Quick add when you cannot be bothered</span><span class="m">Diary</span></div>' +
          '<div class="rrow"><span class="t">A grocery list every Monday, in real packages</span><span class="m">Grocery</span></div>' +
        '</div>' +
        '</div>',
      cta: 'What about honesty'
    }));

    out.push(slide({
      kicker: 'The promise', theme: 'data', aria: 'The honesty promise',
      html: '<div class="rstack">' +
        '<h2 class="rtitle">It will tell you when it is not working</h2>' +
        '<p class="rtext">If the weight stalls, it says so, and says why. If it stalls while the logging is clean, it ' +
        'cuts 100 calories and adds cardio. If it stalls while four dinners are unlogged, it changes nothing and tells ' +
        'you that instead — because changing the plan over missing data would be guessing.</p>' +
        '<p class="rtext"><b>And when something needs to change, it changes the plan. Never you.</b></p>' +
        '<p class="rtext">It also refuses to be stupid about it: the deficit is capped at CDC’s 1,000 a day, your ' +
        'intake never drops below 1,200, and if the goal date cannot be met safely then <b>the date moves, not the food</b>.</p>' +
        '<p class="rfine">It judges the 7-day average, never one morning. One morning is water and salt.</p>' +
        '</div>',
      cta: 'Both of us?'
    }));

    out.push(slide({
      kicker: 'Both of you', theme: 'plain', aria: 'Accountability',
      html: '<div class="rstack">' +
        '<div class="ricon">' + ICON.us + '</div>' +
        '<h2 class="rtitle">You both see everything</h2>' +
        '<p class="rtext">Weight, workouts, meals, grades, missed days — ' + esc(other) + ' sees yours and you see ' +
        esc(other) + '’s. That is not for making fun of each other. It is so neither of you can quietly disappear ' +
        'for a week and have nobody notice.</p>' +
        '<p class="rtext">Mark a gym session done and it checks you were actually at the gym — and stamps it. ' +
        'Though it will never refuse your log over it, because a phone cannot really prove where somebody is and ' +
        'pretending otherwise would just lock you out of your own diary.</p>' +
        '</div>',
      cta: 'Nearly done'
    }));

    out.push(slide({
      kicker: 'Your goal', theme: 'win', aria: 'Your goal',
      html: '<div class="rstack">' +
        '<div class="rpair big">' +
          '<div class="rp"><span class="k">Now</span><span class="v">' + prof.startWeight + '</span></div>' +
          '<div class="rp arrow">→</div>' +
          '<div class="rp"><span class="k">Goal</span><span class="v good">' + prof.goalWeight + '</span></div>' +
        '</div>' +
        '<h2 class="rtitle sm">' + esc(prof.wants || '') + '</h2>' +
        '<p class="rtext">' + (isTowne
          ? 'That is 20 lb, and the date you picked works out to about 1.5 lb a week — inside CDC’s safe band, ' +
            'so the app will run it. If your body turns out to move slower than that, the date moves. Not the food.'
          : 'Recomp is slower on the scale than a cut, which is why the app watches your waist measurement as closely ' +
            'as your weight — the number can sit still while the shape changes.') + '</p>' +
        '</div>',
      cta: isTowne ? 'One last thing' : 'Let’s go'
    }));

    if (isTowne) {
      out.push(slide({
        kicker: 'Every day', theme: 'love', aria: 'The letters',
        html: R.confetti(24) +
          '<div class="rstack">' +
            '<div class="rseal big">' + ICON.letter + '</div>' +
            '<h2 class="rtitle">365 letters, one a day</h2>' +
            '<p class="rtext">Danil wrote you a letter for every day. They are at the end of this reel each morning, ' +
            'and they are kept in the Us tab so you can read any of them again.</p>' +
            '<p class="rtext">They get longer and better as the days go on, and the big ones — a week, a month, a ' +
            'hundred days, a year — were written for those exact days. They talk about your actual progress too, ' +
            'because the app knows it.</p>' +
            '<p class="rfine">Missing a day costs you your flame count. It does not cost you your place in the letters.</p>' +
          '</div>',
        cta: 'Read day one'
      }));
    }

    out.push(slide({
      kicker: 'Ready', theme: isTowne ? 'love' : 'win', aria: 'Start',
      html: '<div class="rstack">' +
        '<h1 class="rhero">' + (isTowne ? 'Let’s go, my love' : 'Let’s go') + '</h1>' +
        '<p class="rtext lead">' + (isTowne
          ? 'Today you do not have to be perfect. You just have to put a number in. That is the whole of day one.'
          : 'Weigh in, do the hour, log the food. Same rules as her.') + '</p>' +
        '<p class="rfine">This reel will not show up again. The short daily one will, each new morning.</p>' +
        '</div>',
      cta: 'Weigh in', ctaAct: 'goto', ctaTab: 'today'
    }));

    return out;
  }

  /* ======================================================================
     The daily reel
     ====================================================================== */
  function dailyReel(v, date) {
    const d = v.data;
    const sessions = S.sessionsByDate(v.key, N.addDays(date, -13), 14);
    const sum = C.dailySummary({
      days: d.days, dateStr: date, profile: v.profile, tgt: v.tgt,
      sessionsByDate: sessions, since: v.profile.startDate,
      lastAdjust: d.adjust && d.adjust.at ? d.adjust : null
    });
    /* Each slide is built defensively. A reel that is one slide short is a
       far better outcome than a morning with no reel at all. */
    const build = function (fn) { try { return fn(); } catch (e) { console.error('reel slide failed', e); return null; } };
    const slides = [
      build(function () { return streakSlide(v, date); }),
      build(function () { return weightSlide(v, date, sum); }),
      build(function () { return progressSlide(v); }),
      build(function () { return workoutSlide(v); }),
      build(function () { return foodSlide(v); }),
      build(function () { return gradeSlide(v, date); }),
      build(function () { return partnerSlide(v, date); }),
      build(function () { return letterSlide(v, date); })
    ].filter(Boolean);
    const last = slides[slides.length - 1];
    if (last && !last.cta) { last.cta = 'Let’s go'; last.ctaAct = 'goto'; last.ctaTab = 'today'; }
    return slides;
  }

  return { dailyReel, welcomeReel, letterCtx, letterDay, showStreak, daysPresent, present,
           streakSlide, letterSlide };
})();
