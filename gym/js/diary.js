/* ===========================================================================
   diary.js — the Diary tab and everything that adds food to it.
   Registers its views and actions onto FIT.UI, same as views.js.
   =========================================================================== */
(function (U) {
  'use strict';
  const S = FIT.STORE, N = FIT.NUTRITION, CDC = FIT.CDC, FOODS = FIT.FOODS,
        L = FIT.LOG, PANTRY = FIT.PANTRY, SCAN = FIT.SCAN;
  const h = U.h, esc = h.esc, ICON = h.ICON, ui = h.ui, lb = h.lb, sgn = h.sgn,
        kk = h.kk, toast = h.toast, render = h.render, mins = h.mins;

  /* search box state, kept out of the store because it is not worth syncing */
  const find = { q: '', tab: 'search', results: [], online: [], busy: false, meal: 'b', msg: '' };
  const draft = { food: null, id: null, qty: 1, unit: '', meal: 'b', entryId: null, src: 'db' };
  const scanState = { on: false, msg: '', manual: '' };

  U.diary = { find, draft, scanState };

  /* =======================================================================
     The tab
     ======================================================================= */
  U.diaryTab = function (v) {
    const date = ui.date;
    const b = L.budget(date);
    const goals = L.macroGoals(b.targets, v.profile);
    let out = '';

    if (!b.targets.ok) {
      return '<section class="card"><h2>Add two numbers first</h2>' +
        '<p class="small">' + esc(b.targets.note) + '</p>' +
        '<button class="btn primary" data-act="sheet" data-v="profile">Open profile</button></section>';
    }

    out += budgetCard(b, goals);
    out += mealsCard(date, b);
    out += waterCard(date, v);
    out += exerciseCard(date, v);
    out += '<section class="card tight"><div class="eyebrow">Numbers behind the target</div>' +
      '<p class="small" style="margin:6px 0">Where ' + kk(b.goal) + ' comes from, your protein target, and how your food list stacks up against CDC’s healthy eating plan.</p>' +
      '<button class="btn sm" data-act="sheet" data-v="goals">Goals &amp; targets</button> ' +
      '<button class="btn sm" data-act="sheet" data-v="macrogoals">Macro split</button></section>';
    return out;
  };

  /* ---------------- the hero: goal - food + exercise ---------------- */
  function budgetCard(b, goals) {
    const t = b.totals;
    const tone = b.over ? 'critical' : b.remaining < b.goal * 0.15 ? 'warning' : 'good';
    const bar = (label, got, goal, color) => {
      const pct = goal > 0 ? Math.min(100, Math.round(got / goal * 100)) : 0;
      const over = goal > 0 && got > goal;
      return '<div class="macro">' +
        '<div class="mrow"><span>' + label + '</span><span class="num">' + Math.round(got) + ' / ' + Math.round(goal) + ' g</span></div>' +
        '<div class="mtrack"><span style="width:' + pct + '%;background:' + color + '"></span></div>' +
        (over ? '<div class="xs" style="color:var(--warning)">' + Math.round(got - goal) + ' g over</div>' : '') +
        '</div>';
    };

    return '<section class="card sec-food">' +
      '<header><div><div class="eyebrow">Calories left today</div>' +
      '<h2>' + (b.over ? kk(-b.remaining) + ' over' : kk(b.remaining) + ' left') + '</h2></div>' +
      '<span class="pill ' + tone + '">' + (b.over ? ICON.alert : ICON.check) + b.pct + '%</span></header>' +

      '<div class="budget">' +
        '<button class="bcell tappable" data-act="sheet" data-v="caloriegoal" ' +
          'aria-label="Change your calorie goal"><div class="k">Goal ' + ICON.pencil + '</div>' +
          '<div class="v num">' + kk(b.goal) + '</div></button>' +
        '<div class="bop">−</div>' +
        '<div class="bcell"><div class="k">Food</div><div class="v num">' + kk(b.eaten) + '</div></div>' +
        '<div class="bop">+</div>' +
        '<div class="bcell"><div class="k">Exercise</div><div class="v num">' + kk(b.exercise) + '</div></div>' +
        '<div class="bop">=</div>' +
        '<div class="bcell strong"><div class="k">Left</div><div class="v num">' + kk(b.remaining) + '</div></div>' +
      '</div>' +
      '<div class="mtrack big"><span style="width:' + Math.min(100, b.pct) + '%;background:' +
        (b.over ? 'var(--critical)' : 'var(--accent)') + '"></span></div>' +

      (goals ? '<div class="hr"></div><div class="eyebrow">Macros</div>' +
        '<div class="macros-grid">' +
          bar('Protein', t.p, goals.p, 'var(--danil)') +
          bar('Carbs', t.c, goals.c, 'var(--towne)') +
          bar('Fat', t.f, goals.f, 'var(--warning)') +
        '</div>' +
        '<p class="xs dim">Target split ' + goals.pct.p + '% protein · ' + goals.pct.c + '% carbs · ' + goals.pct.f + '% fat' +
        (goals.fromPct ? ' (yours)' : ' — protein set from your bodyweight, the rest filled in') + '.</p>' : '') +

      '<div class="hr"></div><div class="grid3">' +
        tile('Fibre', Math.round(t.fib) + ' g', 'DRI ' + b.targets.fiber + ' g') +
        tile('Sugar', Math.round(t.sug) + ' g', '') +
        tile('Sodium', kk(t.na) + ' mg', 'limit ' + kk(CDC.SODIUM_LIMIT)) +
      '</div>' +
      (t.caf ? '<p class="xs dim" style="margin-top:8px">Caffeine ' + kk(t.caf) + ' mg' +
        (t.caf > 400 ? ' — <b style="color:var(--critical)">past the 400 mg a day FDA names as the ceiling for healthy adults.</b>' : '.') + '</p>' : '') +
      (t.alc ? '<p class="xs dim">Alcohol ' + Math.round(t.alc) + ' g, about ' + kk(t.alc * 7) +
        ' kcal of the total. Alcohol is not protein, carbs or fat, which is why the macro bars do not add up to the calories.</p>' : '') +
      '</section>';
  }

  const ptile = (id, k, val) => '<div class="stat"><div class="k">' + esc(k) + '</div>' +
    '<div class="v num" id="' + id + '">' + esc(val) + '</div></div>';

  /* Updated in place as the quantity changes. Re-rendering the page on every
     keystroke fought with the focused input, so this writes the six numbers
     straight into the DOM and leaves the rest of the sheet alone. */
  U.updatePortionPreview = function () {
    const d = U.diary.draft;
    if (!d.food) return;
    const e = L.entryFor(d.id, d.food, d.qty, d.unit, d.src);
    const put = (id, val) => { const el = h.$('#' + id); if (el) el.textContent = val; };
    put('pvK', kk(e.kcal));
    put('pvP', Math.round(e.p) + ' g');
    put('pvC', Math.round(e.c) + ' g');
    put('pvF', Math.round(e.f) + ' g');
    put('pvFib', Math.round(e.fib) + ' g');
    put('pvNa', kk(e.na) + ' mg');
    const btn = h.$('#poSubmit');
    const sel = h.$('#poM');
    if (btn && sel && !d.entryId) btn.textContent = 'Add to ' + L.MEAL_LABEL[sel.value].toLowerCase();
  };

  const tile = (k, val, note) => '<div class="stat"><div class="k">' + esc(k) + '</div>' +
    '<div class="v num">' + esc(val) + '</div>' + (note ? '<div class="n">' + esc(note) + '</div>' : '') + '</div>';

  /* ---------------- the four meals ---------------- */
  function mealsCard(date, b) {
    const log = L.dayLog(date);
    const totals = L.mealTotals(date);
    const v = b.view;
    let out = '';

    L.MEALS.forEach(m => {
      const items = log[m];
      const plan = v.meals && v.meals.meals[m];
      out += '<section class="card meal-card">' +
        '<header><div><div class="eyebrow">' + L.MEAL_LABEL[m] + '</div>' +
        '<h2>' + kk(totals[m].kcal) + ' kcal</h2></div>' +
        '<button class="btn sm primary" data-act="add-food" data-m="' + m + '">' + ICON.plus + ' Add</button></header>';

      if (items.length) {
        out += items.map(e => entryRow(e, m)).join('');
        out += '<div class="macros"><span><b>' + Math.round(totals[m].p) + '</b> g protein</span>' +
          '<span><b>' + Math.round(totals[m].c) + '</b> g carbs</span>' +
          '<span><b>' + Math.round(totals[m].f) + '</b> g fat</span>' +
          '<span><b>' + kk(totals[m].na) + '</b> mg sodium</span></div>';
      } else {
        out += '<p class="small dim" style="margin:4px 0 10px">Nothing logged.</p>';
      }

      /* the planner's suggestion for this slot, loggable in one tap */
      if (plan && m !== 's') {
        const alreadyPlanned = items.some(e => e.src === 'plan');
        out += '<div class="suggest">' +
          '<div class="body"><div class="xs dim">Your plan suggests</div>' +
          '<div class="ttl">' + esc(plan.tpl.name) + '</div>' +
          '<div class="xs dim">' + kk(plan.totals.kcal) + ' kcal · ' + Math.round(plan.totals.p) + ' g protein</div></div>' +
          (alreadyPlanned
            ? '<span class="pill good">' + ICON.check + 'Logged</span>'
            : '<button class="btn sm" data-act="log-plan" data-m="' + m + '">Log it</button>') +
          '</div>';
      }
      out += '<div class="row wrap" style="margin-top:8px">' +
        (items.length ? '<button class="chip sm" data-act="clear-meal" data-m="' + m + '">Clear</button>' : '') +
        '<button class="chip sm" data-act="copy-meal" data-m="' + m + '">Copy yesterday’s</button>' +
        '</div>' +
        '</section>';
    });

    out += '<section class="card tight"><div class="row wrap">' +
      '<button class="btn sm" data-act="copy-day">Copy all of yesterday</button>' +
      '<button class="btn sm" data-act="sheet" data-v="recipes">My recipes</button>' +
      '<button class="btn sm" data-act="sheet" data-v="myfoods">My foods</button>' +
      '</div></section>';
    return out;
  }

  function entryRow(e, meal) {
    const sub = [];
    if (e.brand) sub.push(esc(e.brand));
    sub.push(esc(nice(e.q) + ' ' + e.u));
    sub.push(Math.round(e.p) + ' P / ' + Math.round(e.c) + ' C / ' + Math.round(e.f) + ' F');
    const badge = e.src === 'off' ? 'scanned' : e.src === 'plan' ? 'plan' : e.src === 'recipe' ? 'recipe' : e.src === 'quick' ? 'quick' : '';
    return '<div class="logrow">' +
      '<button class="body" data-act="edit-entry" data-m="' + meal + '" data-id="' + e.id + '">' +
        '<div class="ttl">' + esc(e.n) + (badge ? ' <span class="kindtag">' + badge + '</span>' : '') + '</div>' +
        '<div class="xs dim">' + sub.join(' · ') + '</div>' +
      '</button>' +
      '<div class="kc num">' + kk(e.kcal) + '</div>' +
      '<button class="iconbtn" data-act="del-entry" data-m="' + meal + '" data-id="' + e.id + '" aria-label="Remove">' + ICON.close + '</button>' +
      '</div>';
  }

  const nice = (n) => (Math.round(n * 100) / 100).toString();

  /* ---------------- water ---------------- */
  function waterCard(date, v) {
    const cups = L.water(date);
    const goal = (v.profile.waterGoal || L.WATER_GOAL_DEFAULT);
    const pct = Math.min(100, Math.round(cups / goal * 100));
    let glasses = '';
    for (let i = 0; i < Math.max(goal, cups); i++) {
      glasses += '<button class="glass' + (i < cups ? ' on' : '') + '" data-act="water-set" data-v="' + (i + 1) + '" aria-label="' + (i + 1) + ' cups"></button>';
    }
    return '<section class="card">' +
      '<header><div><div class="eyebrow">Water</div><h2>' + cups + ' of ' + goal + ' cups</h2></div>' +
      '<span class="pill ' + (cups >= goal ? 'good' : 'neutral') + '">' + pct + '%</span></header>' +
      '<div class="glasses">' + glasses + '</div>' +
      '<div class="row wrap" style="margin-top:10px">' +
        '<button class="btn sm" data-act="water-add" data-v="1">+1 cup</button>' +
        '<button class="btn sm" data-act="water-add" data-v="-1">−1</button>' +
        '<button class="chip sm" data-act="water-set" data-v="0">Reset</button>' +
      '</div>' +
      '<p class="xs dim" style="margin-top:8px">Eight cups is a rule of thumb, not a CDC figure — there is no official daily number. ' +
      'Change the goal in Settings if yours is different.</p>' +
      '</section>';
  }

  /* ---------------- exercise on top of the plan ---------------- */
  const EXTRA_ACTIVITIES = ['walk_outdoor', 'walk_brisk', 'run_5mph', 'bike_outdoor', 'bike_static',
    'elliptical', 'row_erg', 'stairs', 'swim', 'jump_rope', 'lift_light', 'lift_vigorous', 'stretch'];

  function exerciseCard(date, v) {
    const list = L.exerciseList(date);
    const total = list.reduce((s, x) => s + (+x.kcal || 0), 0);
    const session = v.session;
    return '<section class="card">' +
      '<header><div><div class="eyebrow">Exercise</div><h2>' + kk(total) + ' kcal extra</h2></div>' +
      '<button class="btn sm" data-act="sheet" data-v="exercise">' + ICON.plus + ' Add</button></header>' +
      '<div class="suggest" style="margin-top:0">' +
        '<div class="body"><div class="xs dim">Today’s planned session</div>' +
        '<div class="ttl">' + esc(session.focusLabel) + '</div>' +
        '<div class="xs dim">' + (session.kind === 'rest' ? 'rest day' : mins(session.totalMinutes) + ' · about ' + kk(session.estKcal) + ' kcal') + '</div></div>' +
        '<span class="pill neutral">in your goal</span>' +
      '</div>' +
      '<p class="xs dim" style="margin:8px 0">Your planned workout is already counted inside the calorie goal, so it is not added again here. ' +
      'Only exercise <i>on top</i> of the plan gives calories back.</p>' +
      (list.length
        ? list.map(x => '<div class="logrow"><div class="body"><div class="ttl">' + esc(x.label) + '</div>' +
            '<div class="xs dim">' + x.minutes + ' min · ' + esc(x.note || '') + '</div></div>' +
            '<div class="kc num">' + kk(x.kcal) + '</div>' +
            '<button class="iconbtn" data-act="del-exercise" data-id="' + x.id + '" aria-label="Remove">' + ICON.close + '</button></div>').join('')
        : '') +
      '</section>';
  }

  /* =======================================================================
     Add-food sheet: search / recent / favourites / scan / quick add
     ======================================================================= */
  U.addFoodSheet = function () {
    const tab = find.tab;
    const tabs = [['search', 'Search'], ['recent', 'Recent'], ['fav', 'Favourites'], ['scan', 'Scan'], ['photo', 'Photo'], ['quick', 'Quick add']];
    let body = '';

    if (tab === 'search') body = searchPane();
    else if (tab === 'recent') body = recentPane();
    else if (tab === 'fav') body = favPane();
    else if (tab === 'scan') body = scanPane();
    else if (tab === 'photo') body = photoPane();
    else body = quickPane();

    return '<h2>Add to ' + L.MEAL_LABEL[find.meal].toLowerCase() + '</h2>' +
      '<div class="row wrap" style="margin:10px 0">' +
        L.MEALS.map(m => '<button class="chip sm" data-act="find-meal" data-m="' + m + '" aria-pressed="' +
          (find.meal === m) + '">' + L.MEAL_LABEL[m] + '</button>').join('') +
      '</div>' +
      '<div class="segment">' + tabs.map(t =>
        '<button data-act="find-tab" data-v="' + t[0] + '"' + (tab === t[0] ? ' aria-current="true"' : '') + '>' + t[1] + '</button>').join('') +
      '</div>' + body;
  };

  function searchPane() {
    let out = '<form data-form="find" style="margin-top:12px"><div class="row" style="gap:8px">' +
      '<input name="q" id="findQ" type="search" placeholder="Search foods…" value="' + esc(find.q) + '" ' +
      'autocomplete="off" style="flex:1;padding:11px 12px;border-radius:11px;border:1.5px solid var(--hair);background:var(--page)">' +
      '<button class="btn primary" type="submit">Find</button></div></form>';

    if (find.msg) out += '<p class="xs dim" style="margin-top:8px">' + esc(find.msg) + '</p>';

    if (!find.q) {
      out += '<p class="small muted" style="margin-top:12px">' + Object.keys(PANTRY.all()).length +
        ' foods built in, plus anything you add yourself. Scan a barcode for packaged things.</p>';
      const freq = L.frequent(null, 8);
      if (freq.length) {
        out += '<div class="eyebrow" style="margin-top:14px">You log these a lot</div>' +
          freq.map(x => pickRow(x.e.k, null, x.e, x.n + '×')).join('');
      }
      return out;
    }

    if (find.results.length) {
      out += '<div class="eyebrow" style="margin-top:14px">Built in</div>' +
        find.results.map(r => pickRow(r.id, r.food)).join('');
    } else {
      out += '<p class="small" style="margin-top:14px">Nothing built in matches “' + esc(find.q) + '”.</p>';
    }

    if (find.busy) out += '<p class="xs dim" style="margin-top:10px">Also checking Open Food Facts…</p>';
    else if (find.online.length) {
      out += '<div class="eyebrow" style="margin-top:14px">Open Food Facts</div>' +
        find.online.map(r => pickRow(r.id, r.food)).join('') +
        '<p class="xs dim">Community data — check it against the packet before you trust it.</p>';
    }

    out += '<button class="btn full" data-act="new-food" style="margin-top:14px">' + ICON.plus + ' Create a food instead</button>';
    return out;
  }

  function pickRow(id, food, entry, badge) {
    const f = food || null;
    const name = f ? f.name : (entry ? entry.n : id);
    const brand = f ? (f.brand || '') : (entry ? entry.brand : '');
    let note;
    if (f) {
      const q = L.defaultQty(f), u = L.units(f)[0];
      note = Math.round((f.kcal || 0) * q) + ' kcal per ' + (f.unit === 'g' ? '100 g' : '1 ' + u.l);
    } else {
      note = kk(entry.kcal) + ' kcal · ' + nice(entry.q) + ' ' + entry.u;
    }
    return '<button class="checkrow" data-act="pick-food" data-id="' + esc(id) + '"' +
      (entry ? ' data-entry="' + esc(JSON.stringify(entry)) + '"' : '') + ' style="width:100%;text-align:left">' +
      '<span class="body"><span class="ttl">' + esc(name) + (badge ? ' <span class="kindtag">' + esc(badge) + '</span>' : '') + '</span>' +
      '<span class="xs dim" style="display:block">' + (brand ? esc(brand) + ' · ' : '') + esc(note) + '</span></span>' +
      '<span class="plusmark">' + ICON.plus + '</span></button>';
  }

  function recentPane() {
    const list = L.recent(null, 30);
    if (!list.length) return '<p class="small muted" style="margin-top:14px">Nothing logged yet. Once you do, it shows up here for one-tap repeats.</p>';
    return '<div class="eyebrow" style="margin-top:14px">Recently logged</div>' +
      list.map(e => pickRow(e.k, null, e)).join('');
  }

  function favPane() {
    const favs = S.me().favs || [];
    const all = PANTRY.all();
    const custom = L.customFoods();
    if (!favs.length) return '<p class="small muted" style="margin-top:14px">No favourites yet. Star a food when you log it and it lands here.</p>';
    return '<div class="eyebrow" style="margin-top:14px">Favourites</div>' +
      favs.map(id => {
        const f = all[id] || custom[id];
        return f ? pickRow(id, f) : '';
      }).join('');
  }

  function scanPane() {
    const can = SCAN.supported() && SCAN.cameraPossible();
    let out = '<div style="margin-top:12px">';
    if (can) {
      out += scanState.on
        ? '<div class="scanbox"><video id="scanVideo" playsinline muted></video><div class="scanline"></div></div>' +
          '<button class="btn full" data-act="scan-stop" style="margin-top:10px">Stop camera</button>'
        : '<button class="btn primary full" data-act="scan-start">' + ICON.scan + ' Scan a barcode</button>';
    } else {
      out += '<div class="banner neutral"><span class="ic">' + ICON.info + '</span><div>' +
        'This browser has no barcode reader built in' + (SCAN.cameraPossible() ? '' : ' and will not give the page a camera') +
        '. On iPhone that is normal — Safari does not have one. Type the number under the barcode instead; it works just as well.</div></div>';
    }
    if (scanState.msg) out += '<div class="banner ' + (scanState.ok ? 'good' : 'warning') + '" style="margin-top:10px">' +
      '<span class="ic">' + (scanState.ok ? ICON.check : ICON.alert) + '</span><div>' + esc(scanState.msg) + '</div></div>';

    out += '<form data-form="barcode" style="margin-top:14px">' +
      '<div class="field"><label for="bcNum">Barcode number</label>' +
      '<input id="bcNum" name="code" inputmode="numeric" pattern="[0-9]*" placeholder="e.g. 857183005007" value="' + esc(scanState.manual) + '"></div>' +
      '<button class="btn primary full" type="submit">Look it up</button></form>' +
      '<p class="xs dim" style="margin-top:10px">Looked up in Open Food Facts, a free community database. ' +
      'Not everything is in it, and what is there was typed in by people, so check it before you trust it.</p>' +
      '</div>';
    return out;
  }


  /* ---------------- photo estimate ---------------- */
  const photo = { busy: false, msg: '', err: false, result: null, preview: '' };
  U.diary.photo = photo;

  function photoPane() {
    const V = FIT.VISION;
    let out = '<div style="margin-top:12px">';

    if (!V.configured()) {
      out += '<div class="banner neutral"><span class="ic">' + ICON.info + '</span><div>' +
        '<b>Needs a Claude API key.</b> Photo estimates are done by Claude, and with no server behind this app ' +
        'the key has to be your own. Settings \u2192 Photo estimates walks through it \u2014 about two minutes, ' +
        'and it costs you a cent or two per photo.</div></div>' +
        '<button class="btn primary full" data-act="sheet" data-v="visionsetup" style="margin-top:10px">Set it up</button>';
      return out + '</div>';
    }
    if (photo.result) return out + photoReview() + '</div>';

    out += '<p class="small muted">Take a picture of the plate. You get an estimate you can edit before anything is logged.</p>' +
      '<label class="btn primary full" style="margin-top:8px">' + ICON.camera + ' Take or choose a photo' +
      '<input type="file" accept="image/*" capture="environment" class="sr" data-input="photo-file"></label>';
    if (photo.preview) out += '<img src="' + photo.preview + '" alt="" style="width:100%;border-radius:var(--radius);margin-top:12px">';
    if (photo.busy) out += '<p class="small" style="margin-top:10px">Reading the photo\u2026 this takes a few seconds.</p>';
    if (photo.msg) out += '<div class="banner ' + (photo.err ? 'warning' : 'neutral') + '" style="margin-top:10px">' +
      '<span class="ic">' + (photo.err ? ICON.alert : ICON.info) + '</span><div>' + esc(photo.msg) + '</div></div>';
    out += '<p class="xs dim" style="margin-top:12px">An estimate from a picture is a guess, and the things it cannot see \u2014 ' +
      'oil, butter, dressing \u2014 move calories more than portion size does. Scanning the barcode or weighing it is always closer.</p>';
    return out + '</div>';
  }

  function photoReview() {
    const r = photo.result;
    const total = r.items.reduce(function (a, b) { return a + b.kcal; }, 0);
    const conf = { high: 'good', medium: 'warning', low: 'serious' };
    let out = '<img src="' + r.dataUrl + '" alt="" style="width:100%;border-radius:var(--radius)">' +
      '<div class="row" style="align-items:baseline;margin-top:12px">' +
      '<div class="eyebrow" style="flex:1">Estimated \u00b7 ' + r.items.length + ' item' + (r.items.length === 1 ? '' : 's') + '</div>' +
      '<b class="num">' + kk(total) + ' kcal</b></div>';
    if (r.note) out += '<p class="small muted" style="margin-top:6px">' + esc(r.note) + '</p>';
    out += r.items.map(function (it, i) {
      return '<div class="logrow"><div class="body">' +
        '<div class="ttl">' + esc(it.name) + ' <span class="pill ' + (conf[it.confidence] || 'neutral') +
        '" style="padding:2px 7px;font-size:.66rem">' + it.confidence + '</span></div>' +
        '<div class="xs dim">' + esc(it.portion) + (it.grams ? ' \u00b7 about ' + it.grams + ' g' : '') +
        ' \u00b7 ' + Math.round(it.p) + ' P / ' + Math.round(it.c) + ' C / ' + Math.round(it.f) + ' F</div></div>' +
        '<div class="kc num">' + kk(it.kcal) + '</div>' +
        '<button class="iconbtn" data-act="photo-drop" data-i="' + i + '" aria-label="Remove">' + ICON.close + '</button></div>';
    }).join('');
    out += '<div class="banner warning" style="margin-top:12px"><span class="ic">' + ICON.alert + '</span><div>' +
      '<b>Check these before logging.</b> Anything marked <i>low</i> is a guess about something the camera cannot see.</div></div>' +
      '<div class="row wrap" style="margin-top:10px">' +
        '<button class="btn primary" data-act="photo-log">Log all ' + r.items.length + ' to ' + L.MEAL_LABEL[find.meal].toLowerCase() + '</button>' +
        '<button class="btn" data-act="photo-reset">Start over</button>' +
      '</div>';
    return out;
  }

  function quickPane() {
    return '<form data-form="quickadd" style="margin-top:14px">' +
      '<p class="small muted">For food you cannot be bothered to look up. Calories are required; the rest is optional.</p>' +
      '<div class="field"><label for="qaK">Calories</label>' +
      '<input id="qaK" name="kcal" type="number" min="0" max="5000" inputmode="numeric" required autofocus></div>' +
      '<div class="row" style="gap:10px">' +
        '<div class="field" style="flex:1"><label for="qaP">Protein (g)</label><input id="qaP" name="p" type="number" min="0" step="0.1" inputmode="decimal"></div>' +
        '<div class="field" style="flex:1"><label for="qaC">Carbs (g)</label><input id="qaC" name="c" type="number" min="0" step="0.1" inputmode="decimal"></div>' +
        '<div class="field" style="flex:1"><label for="qaF">Fat (g)</label><input id="qaF" name="f" type="number" min="0" step="0.1" inputmode="decimal"></div>' +
      '</div>' +
      '<div class="field"><label for="qaN">Name it (optional)</label><input id="qaN" name="label" placeholder="Quick add"></div>' +
      '<button class="btn primary full" type="submit">Add it</button></form>';
  }

  /* =======================================================================
     Portion sheet — chosen food, quantity, unit
     ======================================================================= */
  U.portionSheet = function () {
    const f = draft.food;
    if (!f) return '<h2>Nothing chosen</h2>';
    const us = L.units(f);
    const unit = draft.unit || us[0].l;
    const preview = L.entryFor(draft.id, f, draft.qty, unit, draft.src);
    const fav = S.isFav(draft.id);

    return '<h2>' + esc(f.name) + '</h2>' +
      (f.brand ? '<p class="small muted">' + esc(f.brand) + '</p>' : '') +
      (f.off ? '<p class="xs dim">From Open Food Facts — check it against the packet.</p>' : '') +
      (f.note ? '<p class="small muted">' + esc(f.note) + '</p>' : '') +

      '<form data-form="portion"><div class="row" style="gap:10px;margin-top:12px">' +
        '<div class="field" style="flex:0 0 96px"><label for="poQ">How much</label>' +
        '<input id="poQ" name="qty" type="number" min="0" step="any" inputmode="decimal" value="' + draft.qty + '" data-change="portion-live" data-input="portion-live" required></div>' +
        '<div class="field" style="flex:1"><label for="poU">Unit</label><select id="poU" name="unit" data-change="portion-live">' +
          us.map(u => '<option value="' + esc(u.l) + '"' + (u.l === unit ? ' selected' : '') + '>' + esc(u.l) + '</option>').join('') +
        '</select></div>' +
        '<div class="field" style="flex:1"><label for="poM">Meal</label><select id="poM" name="meal" data-change="portion-live">' +
          L.MEALS.map(m => '<option value="' + m + '"' + (m === draft.meal ? ' selected' : '') + '>' + L.MEAL_LABEL[m] + '</option>').join('') +
        '</select></div>' +
      '</div>' +

      '<div class="grid3" style="margin:4px 0 12px">' +
        ptile('pvK', 'Calories', kk(preview.kcal)) +
        ptile('pvP', 'Protein', Math.round(preview.p) + ' g') +
        ptile('pvC', 'Carbs', Math.round(preview.c) + ' g') +
        ptile('pvF', 'Fat', Math.round(preview.f) + ' g') +
        ptile('pvFib', 'Fibre', Math.round(preview.fib) + ' g') +
        ptile('pvNa', 'Sodium', kk(preview.na) + ' mg') +
      '</div>' +

      '<button class="btn primary full" type="submit" id="poSubmit">' +
        (draft.entryId ? 'Save change' : 'Add to ' + L.MEAL_LABEL[draft.meal].toLowerCase()) + '</button>' +
      '</form>' +
      '<div class="row wrap" style="margin-top:10px">' +
        (draft.id && !draft.id.startsWith('off:') ? '<button class="btn sm" data-act="toggle-fav" data-id="' + esc(draft.id) + '">' +
          (fav ? '★ In favourites' : '☆ Add to favourites') + '</button>' : '') +
        (f.off ? '<button class="btn sm" data-act="save-off-food">Save to my foods</button>' : '') +
        (draft.entryId ? '<button class="btn sm danger" data-act="del-entry" data-m="' + draft.meal + '" data-id="' + draft.entryId + '">Remove</button>' : '') +
      '</div>';
  };

  /* =======================================================================
     My foods / recipes / exercise / goals sheets
     ======================================================================= */

  U.visionSetupSheet = function () {
    const V = FIT.VISION;
    const cur = V.key();
    return '<h2>Photo estimates</h2>' +
      '<p class="small muted">Point the camera at a plate and get calories back. It is done by Claude, ' +
      'and because this app has no server of its own, it uses <b>your</b> API key.</p>' +
      '<div class="banner neutral"><span class="ic">' + ICON.info + '</span><div>' +
      '<b>What this means, plainly.</b> The key is stored in your planner document and on this phone, and ' +
      'sent straight to Anthropic from your browser. Only you and ' + esc(S.DISPLAY[S.partnerKey()]) +
      ' can read that document. Each photo costs you a cent or two on your own Anthropic bill.</div></div>' +
      '<div class="card tight"><div class="eyebrow">Getting a key</div>' +
      '<p class="small" style="margin:6px 0">Make one at <b>console.anthropic.com</b> \u2192 API keys, then paste it below.</p>' +
      '<form data-form="visionkey">' +
      '<div class="field"><label for="vkKey">API key</label>' +
      '<input id="vkKey" name="key" type="password" autocomplete="off" spellcheck="false" ' +
      'placeholder="' + (cur ? 'saved \u2014 paste a new one to replace it' : 'sk-ant-\u2026') + '"></div>' +
      '<div class="field"><label for="vkModel">Which model</label><select id="vkModel" name="model">' +
        V.MODELS.map(function (m) {
          return '<option value="' + m.id + '"' + (m.id === V.model() ? ' selected' : '') + '>' +
            esc(m.label) + ' \u2014 ' + esc(m.note) + '</option>';
        }).join('') + '</select></div>' +
      '<button class="btn primary full" type="submit">Save</button></form>' +
      (cur ? '<button class="btn full danger" data-act="vision-forget" style="margin-top:10px">Remove the key</button>' : '') +
      '</div>' +
      '<p class="xs dim">A photo estimate is the least accurate thing in this app. Use it when the alternative is ' +
      'logging nothing at all \u2014 a barcode or a scale beats it every time.</p>';
  };

  U.calorieGoalSheet = function () {
    const v = S.view(ui.date);
    const t = v.tgt;
    if (!t.ok) return '<h2>Add your height and age first</h2>';
    return '<h2>Your calorie goal</h2>' +
      '<p class="small muted">The app works one out from your weight, your goal and the day\u2019s workout. ' +
      'You can override it with your own number.</p>' +
      '<div class="grid2" style="margin-top:10px">' +
        '<div class="stat"><div class="k">Worked out</div><div class="v num">' + kk(t.computedIntake) + '</div>' +
        '<div class="n">maintenance ' + kk(t.maintenance) + '</div></div>' +
        '<div class="stat"><div class="k">In use now</div><div class="v num">' + kk(t.intake) + '</div>' +
        '<div class="n">' + (t.custom ? 'yours' : 'the calculated one') + '</div></div>' +
      '</div>' +
      (t.custom ? '<div class="banner ' + (t.belowFloor ? 'critical' : t.aboveMaintenance ? 'warning' : 'neutral') + '">' +
        '<span class="ic">' + (t.belowFloor ? ICON.alert : ICON.info) + '</span><div>' + esc(t.customNote) + '</div></div>' : '') +
      '<form data-form="caloriegoal" style="margin-top:4px">' +
      '<div class="field"><label for="cgVal">Your goal (kcal a day)</label>' +
      '<input id="cgVal" name="goal" type="number" min="800" max="6000" inputmode="numeric" ' +
      'value="' + (t.custom ? t.customGoal : '') + '" placeholder="' + t.computedIntake + '"></div>' +
      '<button class="btn primary full" type="submit">Use this number</button></form>' +
      (t.custom ? '<button class="btn full" data-act="goal-auto" style="margin-top:10px">Go back to the calculated goal</button>' : '') +
      '<p class="xs dim" style="margin-top:12px">Setting it yourself is allowed and the app will not argue past one honest sentence. ' +
      'What it will not do is pretend a very low number is fine: below ' + t.floor + ' kcal it says so every time.</p>';
  };

  U.myFoodsSheet = function () {
    const cf = L.customFoods();
    const ids = Object.keys(cf);
    return '<h2>My foods</h2>' +
      '<p class="small muted">Anything you created or saved from a barcode. These are searched first.</p>' +
      (ids.length ? ids.map(id => {
        const f = cf[id];
        return '<div class="logrow"><button class="body" data-act="pick-food" data-id="' + esc(id) + '">' +
          '<div class="ttl">' + esc(f.name) + '</div><div class="xs dim">' +
          Math.round(f.kcal * (f.unit === 'g' ? 100 : 1)) + ' kcal per ' + (f.unit === 'g' ? '100 g' : '1 ' + f.unit) + '</div></button>' +
          '<button class="iconbtn" data-act="del-custom" data-id="' + esc(id) + '" aria-label="Delete">' + ICON.close + '</button></div>';
      }).join('') : '<p class="small dim">None yet.</p>') +
      '<button class="btn primary full" data-act="new-food" style="margin-top:12px">' + ICON.plus + ' Create a food</button>';
  };

  U.newFoodSheet = function () {
    const e = U.diary.editFood || null;
    return '<h2>' + (e ? 'Edit food' : 'Create a food') + '</h2>' +
      '<p class="small muted">Copy the numbers off the packet. Enter them for whatever the label calls one serving.</p>' +
      '<form data-form="newfood">' +
      (e ? '<input type="hidden" name="id" value="' + esc(e.id) + '">' : '') +
      '<div class="field"><label for="nfName">Name</label><input id="nfName" name="name" required value="' + esc(e ? e.f.name : '') + '"></div>' +
      '<div class="field"><label for="nfBrand">Brand (optional)</label><input id="nfBrand" name="brand" value="' + esc(e ? (e.f.brand || '') : '') + '"></div>' +
      '<div class="field"><label for="nfUnit">One serving is called</label><input id="nfUnit" name="unit" required placeholder="bar, cup, slice, g" value="' + esc(e ? e.f.unit : 'serving') + '">' +
      '<span class="hint">Put "g" here to enter the numbers per gram-based label.</span></div>' +
      '<div class="row" style="gap:10px">' +
        '<div class="field" style="flex:1"><label for="nfK">Calories</label><input id="nfK" name="kcal" type="number" min="0" step="any" inputmode="decimal" required value="' + (e ? e.f.kcal : '') + '"></div>' +
        '<div class="field" style="flex:1"><label for="nfP">Protein g</label><input id="nfP" name="p" type="number" min="0" step="any" inputmode="decimal" value="' + (e ? e.f.p : '') + '"></div>' +
      '</div>' +
      '<div class="row" style="gap:10px">' +
        '<div class="field" style="flex:1"><label for="nfC">Carbs g</label><input id="nfC" name="c" type="number" min="0" step="any" inputmode="decimal" value="' + (e ? e.f.c : '') + '"></div>' +
        '<div class="field" style="flex:1"><label for="nfF">Fat g</label><input id="nfF" name="f" type="number" min="0" step="any" inputmode="decimal" value="' + (e ? e.f.f : '') + '"></div>' +
      '</div>' +
      '<div class="row" style="gap:10px">' +
        '<div class="field" style="flex:1"><label for="nfNa">Sodium mg</label><input id="nfNa" name="na" type="number" min="0" step="any" inputmode="decimal" value="' + (e ? (e.f.na || '') : '') + '"></div>' +
        '<div class="field" style="flex:1"><label for="nfFib">Fibre g</label><input id="nfFib" name="fib" type="number" min="0" step="any" inputmode="decimal" value="' + (e ? (e.f.fib || '') : '') + '"></div>' +
        '<div class="field" style="flex:1"><label for="nfSug">Sugar g</label><input id="nfSug" name="sug" type="number" min="0" step="any" inputmode="decimal" value="' + (e ? (e.f.sug || '') : '') + '"></div>' +
      '</div>' +
      '<button class="btn primary full" type="submit">Save</button></form>';
  };

  U.recipesSheet = function () {
    const rs = S.me().recipes || {};
    const ids = Object.keys(rs);
    return '<h2>My recipes</h2>' +
      '<p class="small muted">Build something once out of foods you already have, say how many servings it makes, then log a serving in one tap.</p>' +
      (ids.length ? ids.map(id => {
        const r = rs[id], per = L.recipeServing(r);
        return '<div class="logrow"><button class="body" data-act="log-recipe" data-id="' + esc(id) + '">' +
          '<div class="ttl">' + esc(r.name) + '</div><div class="xs dim">' + kk(per.kcal) + ' kcal a serving · ' +
          (r.items || []).length + ' ingredients · makes ' + r.servings + '</div></button>' +
          '<button class="iconbtn" data-act="del-recipe" data-id="' + esc(id) + '" aria-label="Delete">' + ICON.close + '</button></div>';
      }).join('') : '<p class="small dim">None yet.</p>') +
      '<button class="btn primary full" data-act="new-recipe" style="margin-top:12px">' + ICON.plus + ' Build a recipe</button>';
  };

  U.recipeBuildSheet = function () {
    const b = U.diary.recipe || { name: '', servings: 4, items: [] };
    const t = L.sum(b.items);
    return '<h2>Build a recipe</h2>' +
      '<form data-form="recipe-meta"><div class="row" style="gap:10px">' +
      '<div class="field" style="flex:1"><label for="rcName">Name</label><input id="rcName" name="name" value="' + esc(b.name) + '" required></div>' +
      '<div class="field" style="flex:0 0 110px"><label for="rcServ">Servings</label><input id="rcServ" name="servings" type="number" min="1" max="50" value="' + b.servings + '" required></div>' +
      '</div></form>' +
      '<div class="eyebrow">Ingredients</div>' +
      (b.items.length ? b.items.map((e, i) =>
        '<div class="logrow"><div class="body"><div class="ttl">' + esc(e.n) + '</div>' +
        '<div class="xs dim">' + nice(e.q) + ' ' + esc(e.u) + '</div></div>' +
        '<div class="kc num">' + kk(e.kcal) + '</div>' +
        '<button class="iconbtn" data-act="rc-del" data-i="' + i + '" aria-label="Remove">' + ICON.close + '</button></div>').join('')
        : '<p class="small dim">Nothing added yet.</p>') +
      '<button class="btn full" data-act="rc-add" style="margin-top:10px">' + ICON.plus + ' Add an ingredient</button>' +
      (b.items.length ? '<div class="grid3" style="margin-top:12px">' +
        tile('Whole recipe', kk(t.kcal) + ' kcal', '') +
        tile('A serving', kk(Math.round(t.kcal / Math.max(1, b.servings))) + ' kcal', '') +
        tile('Protein each', Math.round(t.p / Math.max(1, b.servings)) + ' g', '') +
        '</div>' : '') +
      '<button class="btn primary full" data-act="rc-save" style="margin-top:12px">Save recipe</button>';
  };

  U.exerciseSheet = function () {
    const w = S.view(ui.date).latest;
    return '<h2>Log exercise</h2>' +
      '<p class="small muted">Only what you did <i>on top</i> of the planned session. Calories come from CDC’s table where it has the activity, and from its MET value where it does not.</p>' +
      '<form data-form="exercise">' +
      '<div class="field"><label for="exA">Activity</label><select id="exA" name="activity">' +
        EXTRA_ACTIVITIES.map(k => '<option value="' + k + '">' + esc(CDC.ACTIVITIES[k].label) + '</option>').join('') +
      '</select></div>' +
      '<div class="field"><label for="exM">Minutes</label><input id="exM" name="minutes" type="number" min="1" max="600" inputmode="numeric" value="30" required></div>' +
      '<button class="btn primary full" type="submit">Add it</button></form>' +
      '<p class="xs dim" style="margin-top:10px">Burn estimates are rough for everyone — yours get corrected by your actual weight trend each week, which is the measurement that counts.</p>';
  };

  U.macroGoalsSheet = function () {
    const v = S.view(ui.date);
    const g = L.macroGoals(v.tgt, v.profile);
    if (!g) return '<h2>Add your height and age first</h2>';
    return '<h2>Macro split</h2>' +
      '<p class="small muted">What share of your ' + kk(v.tgt.intake) + ' calories each macro should take. They have to add up to 100%.</p>' +
      '<form data-form="macropct"><div class="row" style="gap:10px">' +
      '<div class="field" style="flex:1"><label for="mpP">Protein %</label><input id="mpP" name="p" type="number" min="5" max="80" value="' + g.pct.p + '" required></div>' +
      '<div class="field" style="flex:1"><label for="mpC">Carbs %</label><input id="mpC" name="c" type="number" min="5" max="80" value="' + g.pct.c + '" required></div>' +
      '<div class="field" style="flex:1"><label for="mpF">Fat %</label><input id="mpF" name="f" type="number" min="10" max="70" value="' + g.pct.f + '" required></div>' +
      '</div>' +
      '<button class="btn primary full" type="submit">Save split</button></form>' +
      (g.fromPct ? '<button class="btn full" data-act="macro-reset" style="margin-top:10px">Back to the automatic split</button>' : '') +
      '<p class="xs dim" style="margin-top:10px">The automatic split sets protein from your bodyweight, because that is the number that protects muscle while you lose fat, ' +
      'gives fat a quarter of the calories, and lets carbohydrate take the rest.</p>';
  };
})(FIT.UI);

/* ===========================================================================
   diary actions — appended so the whole Diary feature stays in one file.
   =========================================================================== */
(function (U) {
  'use strict';
  const S = FIT.STORE, N = FIT.NUTRITION, CDC = FIT.CDC, L = FIT.LOG,
        PANTRY = FIT.PANTRY, SCAN = FIT.SCAN;
  const h = U.h, ui = h.ui, toast = h.toast, render = h.render, kk = h.kk;
  const find = U.diary.find, draft = U.diary.draft, scanState = U.diary.scanState;

  function openPortion(id, food, src) {
    draft.id = id; draft.food = food; draft.src = src || (food.off ? 'off' : food.custom ? 'custom' : 'db');
    draft.qty = L.defaultQty(food); draft.unit = L.units(food)[0].l;
    draft.meal = find.meal; draft.entryId = null;
    ui.sheet = { name: 'portion' };
    render();
  }

  function resolveFood(id) {
    const custom = L.customFoods();
    if (custom[id]) return Object.assign({ custom: true }, custom[id]);
    const all = PANTRY.all();
    if (all[id]) return all[id];
    const hit = (find.online || []).find(r => r.id === id);
    return hit ? hit.food : null;
  }

  Object.assign(U.acts, {
    /* live preview as the quantity or unit changes; onChange looks here */
    'portion-live': function () {
      const q = h.$('#poQ'), u = h.$('#poU'), m = h.$('#poM');
      if (!q || !u) return;
      draft.qty = +q.value || 0;
      draft.unit = u.value;
      if (m) draft.meal = m.value;
      U.updatePortionPreview();
    },

    'photo-file': function (t) {
      const f = t.files && t.files[0];
      if (!f) return;
      const ph = U.diary.photo;
      ph.busy = true; ph.msg = ''; ph.err = false; ph.result = null; ph.preview = '';
      render();
      FIT.VISION.shrink(f, 1024).then(function (img) { ph.preview = img.dataUrl; render(); }).catch(function () {});
      FIT.VISION.estimate(f).then(function (r) {
        ph.busy = false;
        if (r.ok) { ph.result = r; ph.msg = ''; } else { ph.err = true; ph.msg = r.error; }
        render();
      });
    },
    'photo-drop': function (t) {
      const ph = U.diary.photo;
      if (!ph.result) return;
      ph.result.items.splice(+t.getAttribute('data-i'), 1);
      if (!ph.result.items.length) ph.result = null;
      render();
    },
    'photo-reset': function () {
      const ph = U.diary.photo;
      ph.result = null; ph.preview = ''; ph.msg = ''; ph.busy = false; render();
    },
    'photo-log': function () {
      const ph = U.diary.photo;
      if (!ph.result) return;
      const entries = ph.result.items.map(FIT.VISION.toEntry);
      S.addEntries(ui.date, find.meal, entries);
      const n = entries.length;
      ph.result = null; ph.preview = ''; ph.msg = '';
      ui.sheet = null; render();
      toast('Logged ' + n + ' item' + (n === 1 ? '' : 's') + ' \u2014 tap any to correct it.', 4200);
    },
    'vision-forget': function () { S.setProfile({ anthropicKey: '' }); render(); toast('Key removed.'); },
    'goal-auto': function () { S.setProfile({ customGoal: 0 }); ui.sheet = null; render(); toast('Back to the calculated goal.'); },
    'add-food': function (t) {
      find.meal = t.getAttribute('data-m') || 'b';
      find.tab = 'search'; find.q = ''; find.results = []; find.online = []; find.msg = '';
      ui.sheet = { name: 'addfood' };
      render();
      setTimeout(function () { const el = h.$('#findQ'); if (el) el.focus(); }, 120);
    },
    'find-tab': function (t) {
      const v = t.getAttribute('data-v');
      if (find.tab === 'scan' && v !== 'scan') { SCAN.stop(); scanState.on = false; }
      find.tab = v; render();
      if (v === 'scan') setTimeout(startCameraIfOn, 60);
    },
    'find-meal': function (t) { find.meal = t.getAttribute('data-m'); draft.meal = find.meal; render(); },

    'pick-food': function (t) {
      const id = t.getAttribute('data-id');
      const raw = t.getAttribute('data-entry');
      if (raw) {                                   /* a repeat of something logged before */
        let e; try { e = JSON.parse(raw); } catch (err) { e = null; }
        if (e) {
          const food = resolveFood(e.k);
          if (food) {
            draft.id = e.k; draft.food = food; draft.src = e.src === 'plan' ? 'db' : e.src;
            draft.qty = e.q; draft.unit = e.u; draft.meal = find.meal; draft.entryId = null;
            ui.sheet = { name: 'portion' }; render(); return;
          }
          S.addEntries(ui.date, find.meal, [Object.assign({}, e, { at: Date.now(), id: undefined })]);
          ui.sheet = null; render(); toast('Added.'); return;
        }
      }
      const food = resolveFood(id);
      if (!food) { toast('That food is no longer available.'); return; }
      openPortion(id, food);
    },

    'edit-entry': function (t) {
      const meal = t.getAttribute('data-m'), id = t.getAttribute('data-id');
      const e = (L.dayLog(ui.date)[meal] || []).find(x => x.id === id);
      if (!e) return;
      const food = resolveFood(e.k);
      if (!food) { toast('This was logged from a food that is gone, so only removing it is possible.'); return; }
      draft.id = e.k; draft.food = food; draft.qty = e.q; draft.unit = e.u;
      draft.meal = meal; draft.entryId = id; draft.src = e.src;
      ui.sheet = { name: 'portion' }; render();
    },
    'del-entry': function (t) {
      S.removeEntry(ui.date, t.getAttribute('data-m'), t.getAttribute('data-id'));
      if (ui.sheet && ui.sheet.name === 'portion') ui.sheet = null;
      render(); toast('Removed.');
    },
    'clear-meal': function (t) { S.clearMeal(ui.date, t.getAttribute('data-m')); render(); toast('Cleared.'); },
    'copy-meal': function (t) {
      const m = t.getAttribute('data-m');
      const n = S.copyDay(N.addDays(ui.date, -1), ui.date, m);
      render(); toast(n ? 'Copied ' + n + ' item' + (n === 1 ? '' : 's') + '.' : 'Nothing logged yesterday for that meal.');
    },
    'copy-day': function () {
      const n = S.copyDay(N.addDays(ui.date, -1), ui.date, null);
      render(); toast(n ? 'Copied ' + n + ' item' + (n === 1 ? '' : 's') + ' from yesterday.' : 'Nothing was logged yesterday.');
    },
    'log-plan': function (t) {
      const m = t.getAttribute('data-m');
      const entries = L.planEntries(ui.date, m);
      if (!entries.length) { toast('No plan for that meal.'); return; }
      S.addEntries(ui.date, m, entries);
      S.toggleMeal(ui.date, m, entries.map(e => ({ id: e.k, q: e.q })));
      render(); toast('Logged ' + entries.length + ' items.');
    },

    /* ---- water ---- */
    'water-add': function (t) { S.setWater(ui.date, L.water(ui.date) + (+t.getAttribute('data-v'))); render(); },
    'water-set': function (t) { S.setWater(ui.date, +t.getAttribute('data-v')); render(); },

    /* ---- exercise ---- */
    'del-exercise': function (t) { S.removeExercise(ui.date, t.getAttribute('data-id')); render(); },

    /* ---- favourites, custom foods, recipes ---- */
    'toggle-fav': function (t) {
      const on = S.toggleFav(t.getAttribute('data-id'));
      render(); toast(on ? 'Added to favourites.' : 'Removed from favourites.');
    },
    'new-food': function () { U.diary.editFood = null; ui.sheet = { name: 'newfood' }; render(); },
    'del-custom': function (t) { S.deleteCustomFood(t.getAttribute('data-id')); render(); toast('Deleted.'); },
    'save-off-food': function () {
      if (!draft.food) return;
      const f = Object.assign({}, draft.food); delete f.off;
      const id = S.saveCustomFood(f);
      draft.id = id; draft.food = Object.assign({ custom: true }, f); draft.src = 'custom';
      render(); toast('Saved to your foods.');
    },
    'new-recipe': function () { U.diary.recipe = { name: '', servings: 4, items: [] }; ui.sheet = { name: 'recipebuild' }; render(); },
    'rc-add': function () {
      U.diary.recipeMode = true;
      find.tab = 'search'; find.q = ''; find.results = []; find.online = [];
      ui.sheet = { name: 'addfood' }; render();
    },
    'rc-del': function (t) {
      const i = +t.getAttribute('data-i');
      if (U.diary.recipe) U.diary.recipe.items.splice(i, 1);
      render();
    },
    'rc-save': function () {
      const b = U.diary.recipe;
      if (!b || !b.name) { toast('Give it a name first.'); return; }
      if (!b.items.length) { toast('Add at least one ingredient.'); return; }
      S.saveRecipe(b);
      U.diary.recipe = null; ui.sheet = { name: 'recipes' }; render(); toast('Recipe saved.');
    },
    'log-recipe': function (t) {
      const id = t.getAttribute('data-id');
      const r = (S.me().recipes || {})[id];
      if (!r) return;
      S.addEntries(ui.date, find.meal || 'd', [L.recipeEntry(id, r, 1)]);
      ui.sheet = null; render(); toast('Logged one serving.');
    },
    'del-recipe': function (t) { S.deleteRecipe(t.getAttribute('data-id')); render(); toast('Deleted.'); },
    'macro-reset': function () { S.clearMacroPct(); ui.sheet = null; render(); toast('Back to the automatic split.'); },

    /* ---- barcode ---- */
    'scan-start': function () { scanState.on = true; scanState.msg = ''; render(); setTimeout(startCameraIfOn, 60); },
    'scan-stop': function () { SCAN.stop(); scanState.on = false; render(); }
  });

  function startCameraIfOn() {
    if (!scanState.on) return;
    const vid = h.$('#scanVideo');
    if (!vid) return;
    SCAN.start(vid, onScanned, function (err) {
      scanState.on = false;
      scanState.ok = false;
      scanState.msg = err === 'nodetector'
        ? 'This browser has no barcode reader. Type the number under the barcode instead.'
        : err;
      render();
    });
  }

  let scanning = false;
  async function onScanned(code) {
    if (scanning) return;
    scanning = true;
    scanState.msg = 'Looking up ' + code + '…'; scanState.ok = true; render();
    const r = await SCAN.lookup(code);
    scanning = false;
    if (!r.ok) {
      scanState.ok = false; scanState.msg = r.error; scanState.manual = code; render();
      return;
    }
    SCAN.stop(); scanState.on = false; scanState.msg = ''; 
    openPortion('off:' + r.code, r.food, 'off');
  }

  Object.assign(U.forms, {
    visionkey: function (data) {
      const k = String(data.key || '').trim();
      const patch = { visionModel: data.model || FIT.VISION.DEFAULT_MODEL };
      if (k) {
        if (!/^sk-ant-/.test(k)) { toast('An Anthropic key starts with sk-ant-.', 4000); return; }
        patch.anthropicKey = k;
      }
      S.setProfile(patch);
      ui.sheet = null; render();
      toast(k ? 'Saved. The Photo tab is live.' : 'Model saved.');
    },

    caloriegoal: function (data) {
      const raw = String(data.goal || '').trim();
      if (!raw) { S.setProfile({ customGoal: 0 }); ui.sheet = null; render(); toast('Back to the calculated goal.'); return; }
      const g = Math.round(+raw);
      if (!(g >= 800 && g <= 6000)) { toast('Pick something between 800 and 6000.'); return; }
      S.setProfile({ customGoal: g });
      render();
      const t = S.view(ui.date).tgt;
      toast(t.belowFloor ? 'Set to ' + g + '. Read the warning above it.' : 'Goal set to ' + g + ' kcal.', 4200);
    },

    find: async function (data) {
      find.q = String(data.q || '').trim();
      find.results = find.q ? L.searchAll(find.q, null, 25) : [];
      find.online = []; find.msg = '';
      find.busy = find.q.length >= 3;
      render();
      if (!find.busy) return;
      const r = await SCAN.searchOnline(find.q, 10);
      find.busy = false;
      find.online = r.results || [];
      if (!r.ok && !find.results.length) find.msg = 'Open Food Facts did not answer, so these are the built-in foods only.';
      render();
    },

    portion: function (data) {
      const f = draft.food;
      if (!f) return;
      const qty = +data.qty;
      if (!(qty > 0)) { toast('Enter how much.'); return; }
      const meal = data.meal || draft.meal;
      const entry = L.entryFor(draft.id, f, qty, data.unit, draft.src);

      if (U.diary.recipeMode) {                       /* building a recipe, not logging */
        U.diary.recipeMode = false;
        U.diary.recipe = U.diary.recipe || { name: '', servings: 4, items: [] };
        U.diary.recipe.items.push(entry);
        ui.sheet = { name: 'recipebuild' }; render(); return;
      }
      if (draft.entryId) {
        S.updateEntry(ui.date, draft.meal, draft.entryId, entry);
        if (meal !== draft.meal) S.moveEntry(ui.date, draft.meal, draft.entryId, meal);
        ui.sheet = null; render(); toast('Updated.'); return;
      }
      S.addEntries(ui.date, meal, [entry]);
      ui.sheet = null; render();
      toast(kk(entry.kcal) + ' kcal added to ' + L.MEAL_LABEL[meal].toLowerCase() + '.');
    },

    quickadd: function (data) {
      const k = +data.kcal;
      if (!(k > 0)) { toast('Calories are needed.'); return; }
      S.addEntries(ui.date, find.meal, [L.quickEntry(k, data.p, data.c, data.f, data.label)]);
      ui.sheet = null; render(); toast(kk(k) + ' kcal added.');
    },

    barcode: async function (data) {
      const code = String(data.code || '').replace(/\D/g, '');
      scanState.manual = code;
      if (code.length < 6) { scanState.ok = false; scanState.msg = 'That is too short to be a barcode.'; render(); return; }
      scanState.ok = true; scanState.msg = 'Looking it up…'; render();
      const r = await SCAN.lookup(code);
      if (!r.ok) { scanState.ok = false; scanState.msg = r.error; render(); return; }
      scanState.msg = '';
      openPortion('off:' + r.code, r.food, 'off');
    },

    newfood: function (data) {
      const unit = String(data.unit || 'serving').trim() || 'serving';
      const isG = unit.toLowerCase() === 'g';
      const n = (x) => Math.max(0, +x || 0);
      const f = {
        name: String(data.name || '').trim(), brand: String(data.brand || '').trim(),
        unit: isG ? 'g' : unit, g: isG ? 1 : 0, step: isG ? 10 : undefined,
        kcal: n(data.kcal), p: n(data.p), c: n(data.c), f: n(data.f),
        na: n(data.na), fib: n(data.fib), sug: n(data.sug), alt: [], tags: []
      };
      if (!f.name) { toast('It needs a name.'); return; }
      if (!(f.kcal > 0)) { toast('Calories are needed.'); return; }
      const id = S.saveCustomFood(f, data.id || null);
      U.diary.editFood = null;
      openPortion(id, Object.assign({ custom: true }, f), 'custom');
      toast('Saved.');
    },

    'recipe-meta': function (data) {
      U.diary.recipe = U.diary.recipe || { name: '', servings: 4, items: [] };
      U.diary.recipe.name = String(data.name || '').trim();
      U.diary.recipe.servings = Math.max(1, +data.servings || 1);
      render();
    },

    exercise: function (data) {
      const key = data.activity, minutes = Math.max(1, +data.minutes || 0);
      const w = S.view(ui.date).latest || S.me().profile.startWeight;
      const kcal = L.exerciseKcal(key, minutes, w);
      S.addExercise(ui.date, {
        key, label: CDC.ACTIVITIES[key].label, minutes, kcal,
        note: CDC.burnNote(key)
      });
      ui.sheet = null; render(); toast('+' + kk(kcal) + ' kcal back in your budget.');
    },

    macropct: function (data) {
      const r = S.setMacroPct(data.p, data.c, data.f);
      if (!r.ok) { toast(r.error, 4500); return; }
      ui.sheet = null; render(); toast('Macro split saved.');
    }
  });
})(FIT.UI);
