/* ===========================================================================
   log.js — the food diary.

   The planner tells you what to eat. This records what you actually ate,
   which is a different job and the one a calorie tracker lives or dies on.

   An entry stores its own resolved macros rather than a pointer to a food.
   If a food's numbers are corrected later, or a custom food is deleted, or a
   barcode product goes away, what you logged in March still reads the same in
   June. That is the whole reason for the duplication.

       { k: 'pd_burger', n: 'Cheeseburger', q: 1, u: 'burger',
         kcal: 395, p: 21, c: 34, f: 19, na: 820, fib: 2, sug: 7,
         caf: 0, alc: 0, src: 'db'|'off'|'custom'|'recipe'|'quick'|'plan',
         at: 1699… }
   =========================================================================== */
window.FIT = window.FIT || {};
FIT.LOG = (() => {
  'use strict';
  const S = FIT.STORE, N = FIT.NUTRITION, FOODS = FIT.FOODS, PANTRY = FIT.PANTRY;

  const MEALS = ['b', 'l', 'd', 's'];
  const MEAL_LABEL = { b: 'Breakfast', l: 'Lunch', d: 'Dinner', s: 'Snacks' };
  const EMPTY = () => ({ kcal: 0, p: 0, c: 0, f: 0, na: 0, fib: 0, sug: 0, caf: 0, alc: 0 });

  /* =======================================================================
     Resolving a food + quantity into an entry
     ======================================================================= */

  /** Every way this food can be measured: its own unit first, then the alts. */
  function units(food) {
    if (!food) return [{ l: 'serving', m: 1 }];
    const base = food.unit === 'g' ? { l: 'g', m: 1 } : { l: food.unit, m: 1 };
    const out = [base];
    (food.alt || []).forEach(a => out.push({ l: a.l, m: a.m }));
    if (food.unit === 'g' && !out.some(u => u.l === 'oz')) out.push({ l: 'oz', m: 28.35 });
    if (food.pkg && food.pkg.units > 1) out.push({ l: food.pkg.label, m: food.pkg.units });
    return out;
  }

  function defaultQty(food) {
    if (!food) return 1;
    if (food.unit === 'g') return 100;
    return 1;
  }

  /** food + quantity (in `unitLabel`) -> a diary entry with macros baked in. */
  function entryFor(id, food, qty, unitLabel, src) {
    const us = units(food);
    const u = us.find(x => x.l === unitLabel) || us[0];
    const base = (+qty || 0) * u.m;          /* quantity in the food's own unit */
    const m = (k) => Math.round(((food[k] || 0) * base) * 100) / 100;
    return {
      k: id, n: food.name, brand: food.brand || '', q: +qty || 0, u: u.l,
      kcal: Math.round((food.kcal || 0) * base),
      p: m('p'), c: m('c'), f: m('f'),
      na: Math.round((food.na || 0) * base),
      fib: m('fib'), sug: m('sug'),
      caf: Math.round((food.caf || 0) * base),
      alc: m('alc'),
      src: src || 'db', at: Date.now()
    };
  }

  /** A free-text "I ate about 400 calories" entry. */
  function quickEntry(kcal, p, c, f, label) {
    return {
      k: 'quick', n: label || 'Quick add', q: 1, u: 'entry',
      kcal: Math.round(+kcal || 0), p: +p || 0, c: +c || 0, f: +f || 0,
      na: 0, fib: 0, sug: 0, caf: 0, alc: 0, src: 'quick', at: Date.now()
    };
  }

  /* =======================================================================
     Reading the day
     ======================================================================= */
  function dayLog(dateStr, personKey) {
    const d = S.person(personKey || S.state.me);
    const rec = (d.days || {})[dateStr] || {};
    const log = rec.log || {};
    const out = {};
    MEALS.forEach(m => { out[m] = Array.isArray(log[m]) ? log[m] : []; });
    return out;
  }

  function sum(list) {
    const t = EMPTY();
    (list || []).forEach(e => {
      t.kcal += +e.kcal || 0; t.p += +e.p || 0; t.c += +e.c || 0; t.f += +e.f || 0;
      t.na += +e.na || 0; t.fib += +e.fib || 0; t.sug += +e.sug || 0;
      t.caf += +e.caf || 0; t.alc += +e.alc || 0;
    });
    for (const k in t) t[k] = Math.round(t[k] * 10) / 10;
    t.kcal = Math.round(t.kcal); t.na = Math.round(t.na); t.caf = Math.round(t.caf);
    return t;
  }

  function mealTotals(dateStr, personKey) {
    const log = dayLog(dateStr, personKey);
    const out = {};
    MEALS.forEach(m => { out[m] = sum(log[m]); });
    out.all = sum(MEALS.flatMap(m => log[m]));
    return out;
  }

  const anythingLogged = (dateStr, personKey) =>
    MEALS.some(m => dayLog(dateStr, personKey)[m].length > 0);

  /* =======================================================================
     The day's calorie budget — the number people actually look at
     ======================================================================= */
  function budget(dateStr, personKey) {
    const key = personKey || S.state.me;
    const v = S.view(dateStr, key);
    const eaten = mealTotals(dateStr, key).all;
    const d = S.person(key);
    const rec = (d.days || {})[dateStr] || {};

    /* The plan already counts the day's session inside maintenance, so only
       exercise logged on top of it is given back as extra calories. */
    const extra = (rec.exercise || []).reduce((s, x) => s + (+x.kcal || 0), 0);
    const goal = v.tgt.ok ? v.tgt.intake : 0;
    const remaining = goal + extra - eaten.kcal;

    return {
      goal, eaten: eaten.kcal, exercise: Math.round(extra), remaining: Math.round(remaining),
      over: remaining < 0, totals: eaten, targets: v.tgt, view: v,
      pct: goal > 0 ? Math.min(150, Math.round(eaten.kcal / goal * 100)) : 0
    };
  }

  /** Macro goals, as percentages of calories the way a tracker states them. */
  function macroGoals(tgt, profile) {
    if (!tgt || !tgt.ok) return null;
    const pct = (profile && profile.macroPct) || null;
    if (pct && pct.p + pct.c + pct.f === 100) {
      return {
        fromPct: true, pct,
        p: Math.round(tgt.intake * pct.p / 100 / 4),
        c: Math.round(tgt.intake * pct.c / 100 / 4),
        f: Math.round(tgt.intake * pct.f / 100 / 9)
      };
    }
    /* Default: protein is set by bodyweight (it protects muscle), fat gets a
       quarter of the calories, carbohydrate takes whatever is left. */
    const p = tgt.protein.target;
    const f = Math.round(tgt.intake * 0.25 / 9);
    const c = Math.max(0, Math.round((tgt.intake - p * 4 - f * 9) / 4));
    const total = p * 4 + c * 4 + f * 9;
    return {
      fromPct: false, p, c, f,
      pct: {
        p: Math.round(p * 4 / total * 100),
        c: Math.round(c * 4 / total * 100),
        f: Math.round(f * 9 / total * 100)
      }
    };
  }

  /* =======================================================================
     Recent, frequent, favourite — how a logged food gets found again
     ======================================================================= */
  function history(personKey, days) {
    const key = personKey || S.state.me;
    const d = S.person(key);
    const today = N.todayStr();
    const seen = [];
    for (let i = 0; i < (days || 60); i++) {
      const dt = N.addDays(today, -i);
      const rec = (d.days || {})[dt];
      if (!rec || !rec.log) continue;
      MEALS.forEach(m => (rec.log[m] || []).forEach(e => seen.push({ e, dt, meal: m })));
    }
    return seen;
  }

  function recent(personKey, limit) {
    const out = [], seen = new Set();
    for (const h of history(personKey, 60)) {
      const id = h.e.k + '|' + h.e.u;
      if (seen.has(id) || h.e.src === 'quick') continue;
      seen.add(id);
      out.push(h.e);
      if (out.length >= (limit || 25)) break;
    }
    return out;
  }

  function frequent(personKey, limit) {
    const counts = {};
    for (const h of history(personKey, 60)) {
      if (h.e.src === 'quick') continue;
      const id = h.e.k + '|' + h.e.u;
      if (!counts[id]) counts[id] = { e: h.e, n: 0 };
      counts[id].n++;
    }
    return Object.values(counts).filter(x => x.n > 1)
      .sort((a, b) => b.n - a.n).slice(0, limit || 25);
  }

  /* =======================================================================
     Custom foods and recipes
     ======================================================================= */
  function customFoods(personKey) {
    const d = S.person(personKey || S.state.me);
    return d.customFoods || {};
  }

  /** A recipe is a list of entries plus a serving count; one serving is logged. */
  function recipeServing(recipe) {
    const t = sum(recipe.items || []);
    const n = Math.max(1, +recipe.servings || 1);
    const per = {};
    for (const k in t) per[k] = Math.round((t[k] / n) * 100) / 100;
    per.kcal = Math.round(t.kcal / n);
    per.na = Math.round(t.na / n);
    return per;
  }

  function recipeEntry(id, recipe, servings) {
    const per = recipeServing(recipe);
    const q = +servings || 1;
    const m = (k) => Math.round((per[k] || 0) * q * 100) / 100;
    return {
      k: 'recipe:' + id, n: recipe.name, q, u: 'serving',
      kcal: Math.round(per.kcal * q), p: m('p'), c: m('c'), f: m('f'),
      na: Math.round(per.na * q), fib: m('fib'), sug: m('sug'),
      caf: m('caf'), alc: m('alc'), src: 'recipe', at: Date.now()
    };
  }

  /* =======================================================================
     Logging a planned meal in one tap
     ======================================================================= */
  function planEntries(dateStr, meal, personKey) {
    const key = personKey || S.state.me;
    const v = S.view(dateStr, key);
    if (!v.meals || !v.meals.meals[meal]) return [];
    return v.meals.meals[meal].items.map(it => {
      const food = FOODS.items[it.id];
      if (!food) return null;
      const e = entryFor(it.id, food, it.q, food.unit === 'g' ? 'g' : food.unit, 'plan');
      return e;
    }).filter(Boolean);
  }

  /* =======================================================================
     Search across everything loggable
     ======================================================================= */
  function searchAll(q, personKey, limit) {
    const key = personKey || S.state.me;
    const custom = {};
    const cf = customFoods(key);
    for (const id of Object.keys(cf)) custom[id] = Object.assign({ custom: true }, cf[id]);
    return PANTRY.search(q, custom, limit);
  }

  /* =======================================================================
     Water
     ======================================================================= */
  const WATER_GOAL_DEFAULT = 8;          /* cups; a convention, not a CDC figure */
  function water(dateStr, personKey) {
    const d = S.person(personKey || S.state.me);
    return +((d.days || {})[dateStr] || {}).water || 0;
  }

  /* =======================================================================
     Exercise logged on top of the plan
     ======================================================================= */
  function exerciseList(dateStr, personKey) {
    const d = S.person(personKey || S.state.me);
    return ((d.days || {})[dateStr] || {}).exercise || [];
  }

  /** Calories for an activity, using the CDC table where it has one. */
  function exerciseKcal(activityKey, minutes, weightLb) {
    return FIT.CDC.burn(activityKey, minutes, weightLb);
  }

  /* =======================================================================
     Nutrition report
     ======================================================================= */
  function reportRange(from, days, personKey) {
    const key = personKey || S.state.me;
    const rows = [];
    for (let i = 0; i < days; i++) {
      const dt = N.addDays(from, i);
      const t = mealTotals(dt, key).all;
      const logged = anythingLogged(dt, key);
      rows.push({ date: dt, totals: t, logged });
    }
    const daysLogged = rows.filter(r => r.logged);
    const avg = EMPTY();
    daysLogged.forEach(r => { for (const k in avg) avg[k] += r.totals[k] || 0; });
    for (const k in avg) avg[k] = daysLogged.length ? Math.round(avg[k] / daysLogged.length * 10) / 10 : 0;
    avg.kcal = Math.round(avg.kcal); avg.na = Math.round(avg.na);
    return { rows, daysLogged: daysLogged.length, avg };
  }

  /** Which foods contributed most of a macro over the window. */
  function topContributors(from, days, field, personKey, limit) {
    const key = personKey || S.state.me;
    const by = {};
    for (let i = 0; i < days; i++) {
      const dt = N.addDays(from, i);
      const log = dayLog(dt, key);
      MEALS.forEach(m => (log[m] || []).forEach(e => {
        const v = +e[field] || 0;
        if (v <= 0) return;
        if (!by[e.n]) by[e.n] = { name: e.n, total: 0, times: 0 };
        by[e.n].total += v; by[e.n].times++;
      }));
    }
    return Object.values(by)
      .map(x => ({ ...x, total: Math.round(x.total * 10) / 10 }))
      .sort((a, b) => b.total - a.total).slice(0, limit || 5);
  }

  /** Days in a row, counting back, with anything logged. */
  function logStreak(dateStr, personKey) {
    const key = personKey || S.state.me;
    let n = 0, start = 0;
    if (!anythingLogged(dateStr, key)) {
      if (!anythingLogged(N.addDays(dateStr, -1), key)) return 0;
      start = 1;
    }
    for (let i = start; i < 400; i++) {
      if (anythingLogged(N.addDays(dateStr, -i), key)) n++; else break;
    }
    return n;
  }

  return {
    MEALS, MEAL_LABEL, EMPTY, units, defaultQty, entryFor, quickEntry,
    dayLog, sum, mealTotals, anythingLogged, budget, macroGoals,
    history, recent, frequent, customFoods, recipeServing, recipeEntry,
    planEntries, searchAll, water, WATER_GOAL_DEFAULT,
    exerciseList, exerciseKcal, reportRange, topContributors, logStreak
  };
})();
