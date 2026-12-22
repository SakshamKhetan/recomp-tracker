(() => {
  const STORAGE_KEY = 'recompos_state_v1';
  const DATA = window.RECOMP_DATA;

  // ---------- Helpers ----------
  const todayISO = () => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const shiftISO = (iso, deltaDays) => {
    const [y, m, d] = iso.split('-').map(Number);
    const dt = new Date(y, m - 1, d + deltaDays);
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  };

  const formatDateNice = (iso) => {
    if (iso === todayISO()) return 'Today';
    if (iso === shiftISO(todayISO(), -1)) return 'Yesterday';
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
  };

  const esc = (str) =>
    String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const formatMMSS = (sec) => {
    const s = Math.max(0, Math.ceil(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  };

  // ---------- Default State ----------
  function createDefaultState() {
    return {
      staplesVersion: DATA.staplesVersion || 2,
      settings: { ...DATA.defaultSettings, startDate: todayISO() },
      staples: DATA.defaultStaples.map((s) => ({ ...s })),
      stapleFilter: 'all',
      activeTab: 'today',
      selectedWorkoutId: 'upper-a',
      selectedNutritionDate: todayISO(),
      // In-progress workout drafts keyed by workoutId
      draftWorkouts: {},
      // Completed workout sessions
      workoutHistory: [],
      // Meals keyed by YYYY-MM-DD -> [{ id, name, calories, protein, carbs, fats, time }]
      mealsByDate: {},
      // Habits keyed by YYYY-MM-DD -> { water: true, ... }
      habitsByDate: {},
      // Foot comfort (1=pain-free ... 5=sore) keyed by YYYY-MM-DD
      footByDate: {},
      // Body metrics: [{ date, value }]
      weights: [{ date: todayISO(), value: 146.0 }],
      waists: []
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      const base = createDefaultState();
      let mergedStaples = base.staples;
      if (parsed.staplesVersion === DATA.staplesVersion && Array.isArray(parsed.staples) && parsed.staples.length) {
        mergedStaples = parsed.staples;
      } else if (Array.isArray(parsed.staples)) {
        const customOnly = parsed.staples.filter((s) => String(s.id).startsWith('custom_'));
        mergedStaples = [...customOnly, ...base.staples];
      }
      return {
        ...base,
        ...parsed,
        staplesVersion: DATA.staplesVersion || 2,
        settings: { ...base.settings, ...(parsed.settings || {}) },
        staples: mergedStaples
      };
    } catch {
      return createDefaultState();
    }
  }

  let state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.error('Failed to persist state:', e);
    }
  }

  // ---------- Toast ----------
  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 2300);
  }

  // ---------- Web Audio Chime ----------
  function playChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      [660, 880].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.16);
        gain.gain.setValueAtTime(0.001, now + i * 0.16);
        gain.gain.exponentialRampToValueAtTime(0.18, now + i * 0.16 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.16 + 0.28);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.16);
        osc.stop(now + i * 0.16 + 0.3);
      });
    } catch {
      // Ignore audio errors on locked devices
    }
  }

  // ---------- Rest Timer (Wall-Clock Accurate) ----------
  const restTimer = {
    totalSec: 90,
    endAt: null,
    intervalId: null
  };

  function startRestTimer(seconds) {
    restTimer.totalSec = Math.max(15, seconds);
    restTimer.endAt = Date.now() + restTimer.totalSec * 1000;
    document.getElementById('rest-timer-bar').classList.remove('hidden');
    updateRestTimerUI();
    clearInterval(restTimer.intervalId);
    restTimer.intervalId = setInterval(updateRestTimerUI, 250);
  }

  function adjustRestTimer(deltaSec) {
    if (!restTimer.endAt) return;
    const remaining = Math.max(0, (restTimer.endAt - Date.now()) / 1000);
    const next = Math.max(5, remaining + deltaSec);
    restTimer.totalSec = Math.max(restTimer.totalSec, next);
    restTimer.endAt = Date.now() + next * 1000;
    updateRestTimerUI();
  }

  function stopRestTimer() {
    clearInterval(restTimer.intervalId);
    restTimer.intervalId = null;
    restTimer.endAt = null;
    document.getElementById('rest-timer-bar').classList.add('hidden');
  }

  function updateRestTimerUI() {
    if (!restTimer.endAt) return;
    const remSec = (restTimer.endAt - Date.now()) / 1000;
    const display = document.getElementById('rest-timer-display');
    const fill = document.getElementById('rest-progress-fill');
    if (remSec <= 0) {
      stopRestTimer();
      playChime();
      if (navigator.vibrate) navigator.vibrate([120, 80, 120]);
      showToast('Rest complete — ready for your next set!');
      return;
    }
    display.textContent = formatMMSS(remSec);
    const pct = Math.max(0, Math.min(100, (remSec / restTimer.totalSec) * 100));
    fill.style.width = `${pct}%`;
  }

  // ---------- Derived Calculations ----------
  function getCurrentWeek() {
    const start = state.settings.startDate || todayISO();
    const [sy, sm, sd] = start.split('-').map(Number);
    const [ty, tm, td] = todayISO().split('-').map(Number);
    const diffDays = Math.floor((new Date(ty, tm - 1, td) - new Date(sy, sm - 1, sd)) / 86400000);
    return Math.max(1, Math.floor(Math.max(0, diffDays) / 7) + 1);
  }

  function getNextRecommendedWorkout() {
    const coreIds = ['upper-a', 'lower-a', 'upper-b', 'lower-b'];
    const lastCore = state.workoutHistory.find((w) => coreIds.includes(w.workoutId));
    if (!lastCore) return DATA.workouts[0];
    const idx = coreIds.indexOf(lastCore.workoutId);
    const nextId = coreIds[(idx + 1) % coreIds.length];
    return DATA.workouts.find((w) => w.id === nextId) || DATA.workouts[0];
  }

  function getLastExerciseLog(exerciseId) {
    for (const session of state.workoutHistory) {
      const found = (session.exercises || []).find((ex) => ex.id === exerciseId);
      if (found && found.sets && found.sets.some((s) => s.done)) {
        return found.sets;
      }
    }
    return null;
  }

  function getDraftForWorkout(workout) {
    const existing = state.draftWorkouts[workout.id];
    const targetSetsFor = (ex) => {
      if (state.settings.tonightLightMode && ex.sets > 2) return 2;
      return ex.sets;
    };

    if (!existing) {
      const draft = {
        warmupDone: {},
        cardioDone: false,
        exercises: {}
      };
      workout.exercises.forEach((ex) => {
        const prev = getLastExerciseLog(ex.id);
        const count = targetSetsFor(ex);
        draft.exercises[ex.id] = Array.from({ length: count }, (_, idx) => ({
          weight: prev && prev[idx] && prev[idx].weight ? prev[idx].weight : '',
          reps: '',
          done: false
        }));
      });
      state.draftWorkouts[workout.id] = draft;
      return draft;
    }

    // Ensure set count matches light mode if untouched
    workout.exercises.forEach((ex) => {
      const desired = targetSetsFor(ex);
      if (!existing.exercises[ex.id]) {
        existing.exercises[ex.id] = Array.from({ length: desired }, () => ({ weight: '', reps: '', done: false }));
      } else {
        const arr = existing.exercises[ex.id];
        const anyDone = arr.some((s) => s.done || s.reps !== '');
        if (!anyDone && arr.length !== desired) {
          const prev = getLastExerciseLog(ex.id);
          existing.exercises[ex.id] = Array.from({ length: desired }, (_, idx) => ({
            weight: prev && prev[idx] && prev[idx].weight ? prev[idx].weight : (arr[idx]?.weight || ''),
            reps: '',
            done: false
          }));
        }
      }
    });
    return existing;
  }

  function getDayMacros(iso) {
    const meals = state.mealsByDate[iso] || [];
    return meals.reduce(
      (acc, m) => ({
        calories: acc.calories + (Number(m.calories) || 0),
        protein: acc.protein + (Number(m.protein) || 0),
        carbs: acc.carbs + (Number(m.carbs) || 0),
        fats: acc.fats + (Number(m.fats) || 0)
      }),
      { calories: 0, protein: 0, carbs: 0, fats: 0 }
    );
  }

  function getWeeklyWorkoutsCount() {
    const cutoff = shiftISO(todayISO(), -6);
    return state.workoutHistory.filter((w) => w.date >= cutoff).length;
  }

  function getRollingWeightAvg(days = 7) {
    if (!state.weights.length) return null;
    const sorted = [...state.weights].sort((a, b) => a.date.localeCompare(b.date));
    const recent = sorted.slice(-days);
    const sum = recent.reduce((acc, x) => acc + Number(x.value), 0);
    return sum / recent.length;
  }

  // ---------- Header & Tabs ----------
  function updateHeader() {
    const titles = {
      today: ['Today', new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })],
      workout: ['Workout', 'Log sets • auto rest timer • foot-safe'],
      nutrition: ['Macros', `Target: ${state.settings.caloriesTarget} kcal • ${state.settings.proteinTarget}g protein`],
      progress: ['Progress', 'Track recomp via weekly avg & waist'],
      plan: ['Plan & Settings', 'Recomp playbook & data backup']
    };
    const [t, sub] = titles[state.activeTab] || titles.today;
    document.getElementById('header-title').textContent = t;
    document.getElementById('header-subtitle').textContent = sub;
    const week = getCurrentWeek();
    document.getElementById('header-pill').textContent = `Week ${week} • ${getWeeklyWorkoutsCount()}/4 lifts`;
  }

  function switchTab(tabId) {
    state.activeTab = tabId;
    saveState();
    document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
    const target = document.getElementById(`view-${tabId}`);
    if (target) target.classList.add('active');
    document.querySelectorAll('.tab-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.tab === tabId);
    });
    updateHeader();
    renderCurrentView();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  // ---------- Render: TODAY ----------
  function renderToday() {
    const el = document.getElementById('view-today');
    const today = todayISO();
    const nextW = getNextRecommendedWorkout();
    const macros = getDayMacros(today);
    const habits = state.habitsByDate[today] || {};
    const footScore = state.footByDate[today] || 0;
    const calPct = Math.min(100, Math.round((macros.calories / state.settings.caloriesTarget) * 100));
    const proPct = Math.min(100, Math.round((macros.protein / state.settings.proteinTarget) * 100));
    const proLeft = Math.max(0, state.settings.proteinTarget - macros.protein);
    const calLeft = Math.max(0, state.settings.caloriesTarget - macros.calories);
    const week = getCurrentWeek();
    const workedOutToday = state.workoutHistory.some((w) => w.date === today);

    el.innerHTML = `
      <div class="card card-hero">
        <div class="card-eyebrow">${workedOutToday ? 'Session Logged Today ✓' : (week === 1 ? 'Start Tonight • Light Technique Phase' : 'Up Next In Your Split')}</div>
        <div class="row-between" style="align-items:flex-start;">
          <div>
            <h2 style="margin:0;font-size:19px;font-weight:750;">${esc(nextW.title)}</h2>
            <p class="muted" style="margin:4px 0 0;">${esc(nextW.subtitle)} • ${esc(nextW.duration)}</p>
          </div>
          <span class="badge badge-mint">${state.settings.tonightLightMode ? '2-Set Ramp' : '3 Sets'}</span>
        </div>
        <ul class="bullet-list" style="margin:10px 0 12px;">
          <li><strong>Warm-up:</strong> 8 min desk-worker mobility + easy bike</li>
          ${nextW.exercises.map((ex) => {
            const setCount = state.settings.tonightLightMode && ex.sets > 2 ? 2 : ex.sets;
            return `<li>${esc(ex.name)} — <span class="num">${setCount} × ${esc(ex.repRange)}</span></li>`;
          }).join('')}
          ${nextW.cardioFinisher ? `<li><strong>Finisher:</strong> ${esc(nextW.cardioFinisher.name)} (${nextW.cardioFinisher.durationMin} min)</li>` : ''}
        </ul>
        <button type="button" class="btn btn-primary" data-start-workout="${nextW.id}">
          ${workedOutToday ? 'Open Next Workout →' : 'Start Workout Now →'}
        </button>
      </div>

      <details>
        <summary>
          <span>Before &amp; After Your Workout</span>
          <span class="badge badge-violet">Evening Guide</span>
        </summary>
        <div style="display:flex;flex-direction:column;gap:10px;">
          <div>
            <div class="small" style="font-weight:700;color:var(--mint);margin-bottom:4px;">PRE-WORKOUT PREP</div>
            <ul class="bullet-list">
              ${DATA.workoutWrapAround.pre.map((item) => `<li>${esc(item)}</li>`).join('')}
            </ul>
          </div>
          <div>
            <div class="small" style="font-weight:700;color:var(--cyan);margin-bottom:4px;">POST-WORKOUT RECOVERY</div>
            <ul class="bullet-list">
              ${DATA.workoutWrapAround.post.map((item) => `<li>${esc(item)}</li>`).join('')}
            </ul>
          </div>
        </div>
      </details>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Today's Macros</h3>
          <button type="button" class="btn btn-secondary btn-sm" data-goto-tab="nutrition">+ Log Food</button>
        </div>
        <div class="macro-grid">
          <div class="macro-box">
            <div class="row-between">
              <span class="small muted">Calories</span>
              <span class="badge badge-amber num">${calPct}%</span>
            </div>
            <div class="macro-val">${macros.calories} <span class="small muted">/ ${state.settings.caloriesTarget}</span></div>
            <div class="macro-target num">${calLeft} kcal remaining</div>
            <div class="bar-track"><div class="bar-fill bar-cal" style="width:${calPct}%"></div></div>
          </div>
          <div class="macro-box">
            <div class="row-between">
              <span class="small muted">Protein</span>
              <span class="badge badge-mint num">${proPct}%</span>
            </div>
            <div class="macro-val">${macros.protein}g <span class="small muted">/ ${state.settings.proteinTarget}g</span></div>
            <div class="macro-target num">${proLeft}g protein left</div>
            <div class="bar-track"><div class="bar-fill bar-pro" style="width:${proPct}%"></div></div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Foot Check-In (Plantar Fasciitis)</h3>
          <span class="badge ${footScore >= 3 ? 'badge-rose' : 'badge-mint'}">${footScore ? `${footScore}/5` : 'Tap to log'}</span>
        </div>
        <p class="muted small" style="margin:0;">How does your heel/arch feel today? (1 = pain-free, 5 = tender)</p>
        <div class="foot-scale">
          ${[1, 2, 3, 4, 5].map((n) => `
            <button type="button" class="foot-btn ${n >= 3 ? 'warn' : ''} ${footScore === n ? 'active' : ''}" data-foot-score="${n}">${n}</button>
          `).join('')}
        </div>
        ${footScore >= 3 ? `<p class="small" style="margin:10px 0 0;color:var(--rose);">Foot feels tender today — stick to stationary bike/rowing for cardio, skip calf raises, and wear supportive sneakers.</p>` : ''}
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Daily Recomp Habits</h3>
          <span class="small muted num">${Object.values(habits).filter(Boolean).length}/${DATA.dailyHabits.length} done</span>
        </div>
        <div class="habit-list">
          ${DATA.dailyHabits.map((h) => {
            const done = !!habits[h.id];
            return `
              <button type="button" class="habit-item ${done ? 'done' : ''}" data-toggle-habit="${h.id}">
                <div class="habit-check">${done ? '✓' : ''}</div>
                <div class="habit-text">
                  <div class="habit-title">${esc(h.title)}</div>
                  <div class="habit-sub">${esc(h.sub)}</div>
                </div>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  // ---------- Render: WORKOUT ----------
  function renderWorkout() {
    const el = document.getElementById('view-workout');
    const workout = DATA.workouts.find((w) => w.id === state.selectedWorkoutId) || DATA.workouts[0];
    const draft = getDraftForWorkout(workout);
    const totalSets = workout.exercises.reduce((acc, ex) => acc + (draft.exercises[ex.id]?.length || 0), 0);
    const doneSets = workout.exercises.reduce(
      (acc, ex) => acc + (draft.exercises[ex.id] || []).filter((s) => s.done).length,
      0
    );

    el.innerHTML = `
      <div class="day-pills">
        ${DATA.workouts.map((w) => `
          <button type="button" class="day-pill ${w.id === workout.id ? 'active' : ''}" data-select-workout="${w.id}">
            ${esc(w.shortName)}
          </button>
        `).join('')}
      </div>

      <div class="card">
        <div class="row-between">
          <div>
            <h2 class="card-title" style="font-size:17px;">${esc(workout.title)}</h2>
            <p class="muted small" style="margin:3px 0 0;">${esc(workout.subtitle)}</p>
          </div>
          <span class="badge badge-mint num">${doneSets}/${totalSets} sets</span>
        </div>
        <div class="toggle-row" style="margin-top:12px;padding-top:12px;border-top:1px solid var(--border);">
          <div>
            <div style="font-size:13px;font-weight:650;">Week 1 Light Mode (2 Sets)</div>
            <div class="small muted">Turn off in Week 2 for full 3-set volume</div>
          </div>
          <button type="button" class="switch ${state.settings.tonightLightMode ? 'on' : ''}" id="toggle-light-mode" aria-label="Toggle Week 1 Light Mode"></button>
        </div>
      </div>

      <details>
        <summary>
          <span>Pre-Workout &amp; Post-Workout Checklist</span>
          <span class="badge badge-amber">Evening Prep</span>
        </summary>
        <div style="display:flex;flex-direction:column;gap:10px;">
          <div>
            <div class="small" style="font-weight:700;color:var(--mint);margin-bottom:4px;">BEFORE YOU LIFT</div>
            <ul class="bullet-list">
              ${DATA.workoutWrapAround.pre.map((item) => `<li>${esc(item)}</li>`).join('')}
            </ul>
          </div>
          <div>
            <div class="small" style="font-weight:700;color:var(--cyan);margin-bottom:4px;">RIGHT AFTER</div>
            <ul class="bullet-list">
              ${DATA.workoutWrapAround.post.map((item) => `<li>${esc(item)}</li>`).join('')}
            </ul>
          </div>
        </div>
      </details>

      <details>
        <summary>
          <span>8-Min Desk-Worker Warm-Up</span>
          <span class="badge badge-violet num">${Object.values(draft.warmupDone || {}).filter(Boolean).length}/${workout.warmup.length}</span>
        </summary>
        <div class="habit-list">
          ${workout.warmup.map((step, i) => {
            const done = !!(draft.warmupDone && draft.warmupDone[i]);
            return `
              <button type="button" class="habit-item ${done ? 'done' : ''}" data-toggle-warmup="${i}">
                <div class="habit-check">${done ? '✓' : ''}</div>
                <div class="habit-text"><div class="habit-title" style="font-weight:500;">${esc(step)}</div></div>
              </button>
            `;
          }).join('')}
        </div>
      </details>

      ${workout.exercises.map((ex, exIdx) => {
        const sets = draft.exercises[ex.id] || [];
        const prev = getLastExerciseLog(ex.id);
        return `
          <div class="exercise-card">
            <div class="exercise-top">
              <div>
                <h3 class="exercise-name">${exIdx + 1}. ${esc(ex.name)}</h3>
                <div class="exercise-meta">Target: ${sets.length} × ${esc(ex.repRange)} • Rest ${formatMMSS(ex.restSec)} • Alt: ${esc(ex.alt)}</div>
              </div>
              ${ex.footSafe ? `<span class="badge badge-mint">Foot-Safe</span>` : ''}
            </div>
            <div class="cue-box">${esc(ex.cue)}</div>
            <div class="set-table">
              <div class="set-head">
                <span>Set</span>
                <span>Prev</span>
                <span>lbs</span>
                <span>Reps</span>
                <span>Done</span>
              </div>
              ${sets.map((s, sIdx) => {
                const p = prev && prev[sIdx] ? `${prev[sIdx].weight || '-'}×${prev[sIdx].reps || '-'}` : '—';
                return `
                  <div class="set-row ${s.done ? 'completed' : ''}">
                    <div class="set-num">${sIdx + 1}</div>
                    <div class="set-prev">${esc(p)}</div>
                    <input type="number" inputmode="decimal" step="0.5" placeholder="0" class="set-input"
                      data-ex-id="${ex.id}" data-set-idx="${sIdx}" data-field="weight" value="${esc(s.weight)}" />
                    <input type="number" inputmode="numeric" placeholder="${esc(ex.repRange.split('–')[0])}" class="set-input"
                      data-ex-id="${ex.id}" data-set-idx="${sIdx}" data-field="reps" value="${esc(s.reps)}" />
                    <button type="button" class="set-done-btn"
                      data-toggle-set="${ex.id}" data-set-idx="${sIdx}" data-rest="${ex.restSec}">
                      ${s.done ? '✓' : '○'}
                    </button>
                  </div>
                `;
              }).join('')}
            </div>
            <div class="row-between" style="margin-top:10px;">
              <button type="button" class="btn btn-secondary btn-sm" data-add-set="${ex.id}">+ Add Set</button>
              <button type="button" class="btn btn-secondary btn-sm" data-manual-rest="${ex.restSec}">⏱ Rest ${formatMMSS(ex.restSec)}</button>
            </div>
          </div>
        `;
      }).join('')}

      ${workout.cardioFinisher ? `
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Cardio Finisher (Low-Impact)</h3>
            <span class="badge badge-mint">${workout.cardioFinisher.durationMin} min</span>
          </div>
          <p class="muted" style="margin:0 0 10px;"><strong>${esc(workout.cardioFinisher.name)}:</strong> ${esc(workout.cardioFinisher.cue)}</p>
          <button type="button" class="habit-item ${draft.cardioDone ? 'done' : ''}" id="toggle-cardio-done">
            <div class="habit-check">${draft.cardioDone ? '✓' : ''}</div>
            <div class="habit-text">
              <div class="habit-title">Mark ${workout.cardioFinisher.durationMin} min Zone 2 Cardio Complete</div>
            </div>
          </button>
        </div>
      ` : ''}

      <div class="row-gap">
        <button type="button" class="btn btn-primary" id="finish-workout-btn">Finish & Save Workout ✓</button>
      </div>
    `;
  }

  // ---------- Render: NUTRITION ----------
  function renderNutrition() {
    const el = document.getElementById('view-nutrition');
    const date = state.selectedNutritionDate || todayISO();
    const meals = state.mealsByDate[date] || [];
    const totals = getDayMacros(date);
    const calPct = Math.min(100, Math.round((totals.calories / state.settings.caloriesTarget) * 100));
    const proPct = Math.min(100, Math.round((totals.protein / state.settings.proteinTarget) * 100));
    const carbPct = Math.min(100, Math.round((totals.carbs / state.settings.carbsTarget) * 100));
    const fatPct = Math.min(100, Math.round((totals.fats / state.settings.fatsTarget) * 100));

    el.innerHTML = `
      <div class="date-row">
        <button type="button" class="icon-btn" data-shift-date="-1" aria-label="Previous day">‹</button>
        <span class="date-label">${esc(formatDateNice(date))} <span class="small muted">(${date})</span></span>
        <button type="button" class="icon-btn" data-shift-date="1" aria-label="Next day">›</button>
      </div>

      <div class="card">
        <div class="macro-grid">
          <div class="macro-box">
            <div class="small muted">Calories</div>
            <div class="macro-val">${totals.calories} <span class="small muted">/ ${state.settings.caloriesTarget}</span></div>
            <div class="bar-track"><div class="bar-fill bar-cal" style="width:${calPct}%"></div></div>
          </div>
          <div class="macro-box">
            <div class="small muted">Protein (Priority #1)</div>
            <div class="macro-val">${totals.protein}g <span class="small muted">/ ${state.settings.proteinTarget}g</span></div>
            <div class="bar-track"><div class="bar-fill bar-pro" style="width:${proPct}%"></div></div>
          </div>
          <div class="macro-box">
            <div class="small muted">Carbs</div>
            <div class="macro-val">${totals.carbs}g <span class="small muted">/ ${state.settings.carbsTarget}g</span></div>
            <div class="bar-track"><div class="bar-fill bar-carb" style="width:${carbPct}%"></div></div>
          </div>
          <div class="macro-box">
            <div class="small muted">Fats</div>
            <div class="macro-val">${totals.fats}g <span class="small muted">/ ${state.settings.fatsTarget}g</span></div>
            <div class="bar-track"><div class="bar-fill bar-fat" style="width:${fatPct}%"></div></div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">1-Tap Indian Staples</h3>
          <span class="small muted">Veg Core + Gradual Egg/Chicken</span>
        </div>
        <div class="day-pills" style="margin-bottom:10px;">
          <button type="button" class="day-pill ${(state.stapleFilter || 'all') === 'all' ? 'active' : ''}" data-staple-filter="all">All</button>
          <button type="button" class="day-pill ${state.stapleFilter === 'veg' ? 'active' : ''}" data-staple-filter="veg">Pure Veg</button>
          <button type="button" class="day-pill ${state.stapleFilter === 'nonveg' ? 'active' : ''}" data-staple-filter="nonveg">Eggs &amp; Chicken</button>
        </div>
        <div class="staple-grid">
          ${state.staples.filter((s) => {
            if (state.stapleFilter === 'veg') return !s.tag || s.tag === 'Veg';
            if (state.stapleFilter === 'nonveg') return s.tag === 'Egg' || s.tag === 'Chicken';
            return true;
          }).map((s) => `
            <button type="button" class="staple-btn" data-quick-staple="${esc(s.id)}">
              <div class="row-between" style="width:100%;">
                <span class="staple-name">${esc(s.name)}</span>
              </div>
              <span class="staple-meta">${s.protein}g P • ${s.calories} kcal${s.tag && s.tag !== 'Veg' ? ` • ${esc(s.tag)}` : ''}</span>
            </button>
          `).join('')}
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Full-Day Indian Meal Plans</h3>
          <span class="small muted">~2,050 kcal • ~135g P</span>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${(DATA.indianMealTemplates || []).map((tpl, idx) => `
            <details ${idx === 0 ? 'open' : ''}>
              <summary>
                <span>${esc(tpl.title)}</span>
                <span class="badge ${idx === 0 ? 'badge-mint' : 'badge-amber'}">${esc(tpl.badge)}</span>
              </summary>
              <p class="small muted" style="margin:0 0 8px;">${esc(tpl.summary)}</p>
              <ul class="bullet-list">
                ${tpl.meals.map((m) => `<li><strong>${esc(m.slot)}:</strong> ${esc(m.item)} <span class="num" style="color:var(--mint);">(${m.pro}g P, ${m.cal} kcal)</span></li>`).join('')}
              </ul>
            </details>
          `).join('')}
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Log Custom Meal / Takeout</h3>
        </div>
        <form id="custom-meal-form" class="form-grid">
          <div class="form-field full">
            <label for="meal-name">Meal Name</label>
            <input id="meal-name" class="text-input" type="text" placeholder="e.g., Paneer Tikka Bowl or Burrito Bowl" required />
          </div>
          <div class="form-field">
            <label for="meal-cal">Calories (kcal)</label>
            <input id="meal-cal" class="text-input" type="number" inputmode="numeric" placeholder="550" required />
          </div>
          <div class="form-field">
            <label for="meal-pro">Protein (g)</label>
            <input id="meal-pro" class="text-input" type="number" inputmode="numeric" placeholder="38" required />
          </div>
          <div class="form-field">
            <label for="meal-carb">Carbs (g, opt)</label>
            <input id="meal-carb" class="text-input" type="number" inputmode="numeric" placeholder="50" />
          </div>
          <div class="form-field">
            <label for="meal-fat">Fats (g, opt)</label>
            <input id="meal-fat" class="text-input" type="number" inputmode="numeric" placeholder="18" />
          </div>
          <div class="form-field full row-gap" style="margin-top:4px;">
            <button type="submit" class="btn btn-primary" style="flex:1;">+ Add to ${esc(formatDateNice(date))}</button>
            <button type="button" class="btn btn-secondary" id="save-as-staple-btn">Save Staple</button>
          </div>
        </form>
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Logged Food (${meals.length})</h3>
        </div>
        ${meals.length === 0 ? `<p class="muted" style="margin:0;">Nothing logged for ${esc(formatDateNice(date))} yet. Tap a staple above to add it in 1 second.</p>` : `
          <div class="log-list">
            ${meals.map((m) => `
              <div class="log-row">
                <div>
                  <div class="log-name">${esc(m.name)}</div>
                  <div class="log-sub">${m.protein}g P • ${m.calories} kcal${m.carbs || m.fats ? ` • ${m.carbs}g C / ${m.fats}g F` : ''}</div>
                </div>
                <button type="button" class="icon-btn" data-delete-meal="${esc(m.id)}" aria-label="Remove meal">✕</button>
              </div>
            `).join('')}
          </div>
        `}
      </div>
    `;
  }

  // ---------- SVG Line Chart Builder ----------
  function renderSparkChart(points, unit, color) {
    if (!points.length) {
      return `<p class="muted small" style="margin:8px 0 0;">Log at least 2 entries to see your trend curve.</p>`;
    }
    const sorted = [...points].sort((a, b) => a.date.localeCompare(b.date)).slice(-14);
    const vals = sorted.map((p) => Number(p.value));
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const pad = max === min ? 1 : (max - min) * 0.25;
    const lo = min - pad;
    const hi = max + pad;
    const w = 360;
    const h = 130;
    const mx = 16;
    const my = 18;

    const coords = sorted.map((p, i) => {
      const x = sorted.length === 1 ? w / 2 : mx + (i / (sorted.length - 1)) * (w - mx * 2);
      const y = h - my - ((Number(p.value) - lo) / (hi - lo)) * (h - my * 2);
      return { x, y, ...p };
    });

    const linePath = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ');
    const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${h - 6} L ${coords[0].x.toFixed(1)} ${h - 6} Z`;

    return `
      <svg viewBox="0 0 ${w} ${h}" class="chart-wrap" aria-label="Trend chart">
        <defs>
          <linearGradient id="grad-${unit}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${color}" stop-opacity="0.32" />
            <stop offset="100%" stop-color="${color}" stop-opacity="0.0" />
          </linearGradient>
        </defs>
        ${sorted.length > 1 ? `<path d="${areaPath}" fill="url(#grad-${unit})" />` : ''}
        ${sorted.length > 1 ? `<path d="${linePath}" fill="none" stroke="${color}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" />` : ''}
        ${coords.map((c, i) => `
          <circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="${i === coords.length - 1 ? 4.5 : 3}" fill="${color}" />
        `).join('')}
        <text x="${mx}" y="13" fill="#93a0b8" font-size="10.5">${max.toFixed(1)} ${unit}</text>
        <text x="${mx}" y="${h - 4}" fill="#66738c" font-size="10.5">${min.toFixed(1)} ${unit}</text>
        <text x="${w - mx}" y="13" fill="${color}" font-size="11" font-weight="700" text-anchor="end">Latest: ${vals[vals.length - 1].toFixed(1)} ${unit}</text>
      </svg>
    `;
  }

  // ---------- Render: PROGRESS ----------
  function renderProgress() {
    const el = document.getElementById('view-progress');
    const avgW = getRollingWeightAvg(7);
    const latestWaist = state.waists.length ? [...state.waists].sort((a, b) => b.date.localeCompare(a.date))[0] : null;
    const firstWaist = state.waists.length > 1 ? [...state.waists].sort((a, b) => a.date.localeCompare(b.date))[0] : null;
    const waistDelta = latestWaist && firstWaist ? (latestWaist.value - firstWaist.value).toFixed(1) : null;

    // Recomp coach advice
    let coachMsg = 'Log morning weight 3–4×/week and waist every 2 weeks. Ignore single-day water fluctuations!';
    if (waistDelta !== null && Number(waistDelta) < 0) {
      coachMsg = `Waist is down ${Math.abs(Number(waistDelta))} in while lifting! Your body recomposition is working — stay right at ${state.settings.caloriesTarget} kcal.`;
    } else if (state.weights.length >= 6 && avgW && avgW > 147.8) {
      coachMsg = 'Weekly average weight is creeping up slightly. If waist hasn’t dropped after 3 weeks, trim 150 kcal/day or add 10 min Zone 2 cycling.';
    } else if (state.weights.length >= 6 && avgW && avgW < 143.0) {
      coachMsg = 'Scale is dropping fairly fast. If energy feels low in evening lifts, add +150 kcal/day (mostly carbs pre-workout).';
    }

    el.innerHTML = `
      <div class="stat-strip">
        <div class="stat-box">
          <div class="stat-box-val">${avgW ? avgW.toFixed(1) : '—'} <span class="small muted">lb</span></div>
          <div class="stat-box-label">7-Day Avg Weight</div>
        </div>
        <div class="stat-box">
          <div class="stat-box-val">${latestWaist ? `${latestWaist.value}"` : '—'}</div>
          <div class="stat-box-label">Waist (Navel)</div>
        </div>
        <div class="stat-box">
          <div class="stat-box-val">${state.workoutHistory.length}</div>
          <div class="stat-box-label">Workouts Done</div>
        </div>
      </div>

      <div class="card card-hero">
        <div class="card-eyebrow">Recomp Coach Check</div>
        <p style="margin:0;font-size:13.5px;line-height:1.45;">${esc(coachMsg)}</p>
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Morning Weight (lbs)</h3>
          <span class="small muted">3–4×/week after bathroom</span>
        </div>
        <form id="weight-form" class="row-gap">
          <input id="weight-input" class="text-input" type="number" step="0.1" inputmode="decimal" placeholder="146.0" required style="flex:1;" />
          <button type="submit" class="btn btn-primary" style="width:auto;">Log lbs</button>
        </form>
        ${renderSparkChart(state.weights, 'lbs', '#10b981')}
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Waist at Belly Button (inches)</h3>
          <span class="small muted">Every 2 weeks • #1 belly-fat metric</span>
        </div>
        <form id="waist-form" class="row-gap">
          <input id="waist-input" class="text-input" type="number" step="0.1" inputmode="decimal" placeholder="32.5" required style="flex:1;" />
          <button type="submit" class="btn btn-primary" style="width:auto;">Log in</button>
        </form>
        ${renderSparkChart(state.waists, 'in', '#22d3ee')}
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Workout History</h3>
          <span class="small muted">${state.workoutHistory.length} saved</span>
        </div>
        ${state.workoutHistory.length === 0 ? `<p class="muted" style="margin:0;">Complete your first workout tonight to start tracking strength progression!</p>` : `
          <div class="log-list">
            ${state.workoutHistory.slice(0, 15).map((s) => {
              const setsDone = (s.exercises || []).reduce((acc, ex) => acc + ex.sets.filter((x) => x.done).length, 0);
              const vol = (s.exercises || []).reduce((acc, ex) => acc + ex.sets.reduce((a, x) => a + (x.done ? (Number(x.weight) || 0) * (Number(x.reps) || 0) : 0), 0), 0);
              return `
                <div class="log-row">
                  <div>
                    <div class="log-name">${esc(s.title)}</div>
                    <div class="log-sub">${esc(formatDateNice(s.date))} (${s.date}) • ${setsDone} sets${vol ? ` • ${vol.toLocaleString()} lb vol` : ''}${s.cardioDone ? ' • +Zone 2' : ''}</div>
                  </div>
                  <button type="button" class="icon-btn" data-delete-session="${esc(s.id)}" aria-label="Delete session">✕</button>
                </div>
              `;
            }).join('')}
          </div>
        `}
      </div>
    `;
  }

  // ---------- Render: PLAN & SETTINGS ----------
  function renderPlan() {
    const el = document.getElementById('view-plan');
    el.innerHTML = `
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Your Daily Targets</h3>
        </div>
        <form id="settings-form" class="form-grid">
          <div class="form-field">
            <label for="set-cal">Calories (kcal)</label>
            <input id="set-cal" class="text-input" type="number" value="${state.settings.caloriesTarget}" />
          </div>
          <div class="form-field">
            <label for="set-pro">Protein (g)</label>
            <input id="set-pro" class="text-input" type="number" value="${state.settings.proteinTarget}" />
          </div>
          <div class="form-field">
            <label for="set-carb">Carbs (g)</label>
            <input id="set-carb" class="text-input" type="number" value="${state.settings.carbsTarget}" />
          </div>
          <div class="form-field">
            <label for="set-fat">Fats (g)</label>
            <input id="set-fat" class="text-input" type="number" value="${state.settings.fatsTarget}" />
          </div>
          <div class="form-field full">
            <label for="set-start">Program Start Date</label>
            <input id="set-start" class="text-input" type="date" value="${esc(state.settings.startDate)}" />
          </div>
          <div class="form-field full">
            <button type="submit" class="btn btn-primary">Save Targets</button>
          </div>
        </form>
      </div>

      <details open>
        <summary><span>How to Progress (Double Progression)</span><span>▾</span></summary>
        <ul class="bullet-list">
          <li><strong>Weeks 1–2:</strong> Leave 3–4 reps in the tank on every set. Learn form and build the evening habit.</li>
          <li><strong>Week 3+:</strong> Work 1–2 reps shy of technical failure. Once you hit the top of the rep range on all sets cleanly (e.g., 3 × 10), increase weight by 5 lbs (or 1 machine pin) next session and restart at 8 reps.</li>
        </ul>
      </details>

      <details>
        <summary><span>Plantar Fasciitis Rulebook</span><span>▾</span></summary>
        <ul class="bullet-list">
          <li>Wear supportive, cushioned sneakers — skip barefoot/minimalist lifting for now.</li>
          <li>Stick to <strong>stationary bike, rower, or elliptical</strong> for cardio; avoid running and jumping until pain-free for months.</li>
          <li>If heel/arch pain rises above 2/10 on any lower-body lift, switch to seated machines (leg press, leg curl, leg extension).</li>
        </ul>
      </details>

      <details>
        <summary><span>Ordering Out & Veg+Egg/Chicken Rules</span><span>▾</span></summary>
        <ul class="bullet-list">
          <li>Anchor every meal around <strong>30–40g protein</strong> first (chicken breast, egg whites + eggs, whey shake, soya chunks, Greek yogurt, tofu, low-fat paneer).</li>
          <li>When ordering out: pick tandoori/grilled proteins or double-protein bowls, ask for creamy sauces on the side, and skip liquid calories.</li>
          <li>No caffeine after 2–3 PM so evening lifts don’t cut into your 7.5-hour sleep goal.</li>
        </ul>
      </details>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Backup & Restore Data</h3>
        </div>
        <p class="muted small" style="margin:0 0 12px;">All your logs stay private on your iPhone. Export a JSON backup anytime.</p>
        <div class="row-gap" style="flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary" id="export-btn" style="flex:1;">Export Backup</button>
          <label class="btn btn-secondary" style="flex:1;cursor:pointer;">
            Import Backup
            <input type="file" id="import-file" accept="application/json" style="display:none;" />
          </label>
        </div>
        <button type="button" class="btn btn-danger" id="reset-btn" style="width:100%;margin-top:10px;">Reset All Data</button>
      </div>
    `;
  }

  function renderCurrentView() {
    if (state.activeTab === 'today') renderToday();
    else if (state.activeTab === 'workout') renderWorkout();
    else if (state.activeTab === 'nutrition') renderNutrition();
    else if (state.activeTab === 'progress') renderProgress();
    else if (state.activeTab === 'plan') renderPlan();
    updateHeader();
  }

  // ---------- Event Delegation ----------
  document.addEventListener('click', (e) => {
    const target = e.target.closest('button, [data-tab]');
    if (!target) return;

    // Bottom tabs
    if (target.classList.contains('tab-btn') && target.dataset.tab) {
      switchTab(target.dataset.tab);
      return;
    }

    if (target.dataset.gotoTab) {
      switchTab(target.dataset.gotoTab);
      return;
    }

    // Rest timer controls
    if (target.dataset.timerAdjust) {
      adjustRestTimer(Number(target.dataset.timerAdjust));
      return;
    }
    if (target.id === 'rest-timer-skip') {
      stopRestTimer();
      return;
    }

    // Today actions
    if (target.dataset.startWorkout) {
      state.selectedWorkoutId = target.dataset.startWorkout;
      saveState();
      switchTab('workout');
      return;
    }

    if (target.dataset.toggleHabit) {
      const today = todayISO();
      state.habitsByDate[today] = state.habitsByDate[today] || {};
      state.habitsByDate[today][target.dataset.toggleHabit] = !state.habitsByDate[today][target.dataset.toggleHabit];
      saveState();
      renderToday();
      return;
    }

    if (target.dataset.footScore) {
      const today = todayISO();
      state.footByDate[today] = Number(target.dataset.footScore);
      saveState();
      renderToday();
      showToast(`Foot comfort logged: ${target.dataset.footScore}/5`);
      return;
    }

    // Workout actions
    if (target.dataset.selectWorkout) {
      state.selectedWorkoutId = target.dataset.selectWorkout;
      saveState();
      renderWorkout();
      return;
    }

    if (target.id === 'toggle-light-mode') {
      state.settings.tonightLightMode = !state.settings.tonightLightMode;
      saveState();
      renderWorkout();
      showToast(state.settings.tonightLightMode ? 'Week 1 Light Mode ON (2 sets)' : 'Full 3-Set Mode ON');
      return;
    }

    if (target.dataset.toggleWarmup !== undefined) {
      const workout = DATA.workouts.find((w) => w.id === state.selectedWorkoutId);
      const draft = getDraftForWorkout(workout);
      const idx = target.dataset.toggleWarmup;
      draft.warmupDone[idx] = !draft.warmupDone[idx];
      saveState();
      renderWorkout();
      return;
    }

    if (target.dataset.toggleSet) {
      const workout = DATA.workouts.find((w) => w.id === state.selectedWorkoutId);
      const draft = getDraftForWorkout(workout);
      const exId = target.dataset.toggleSet;
      const idx = Number(target.dataset.setIdx);
      const setObj = draft.exercises[exId][idx];
      setObj.done = !setObj.done;
      saveState();
      renderWorkout();
      if (setObj.done) {
        startRestTimer(Number(target.dataset.rest) || 90);
      }
      return;
    }

    if (target.dataset.addSet) {
      const workout = DATA.workouts.find((w) => w.id === state.selectedWorkoutId);
      const draft = getDraftForWorkout(workout);
      const arr = draft.exercises[target.dataset.addSet];
      const lastW = arr.length ? arr[arr.length - 1].weight : '';
      arr.push({ weight: lastW, reps: '', done: false });
      saveState();
      renderWorkout();
      return;
    }

    if (target.dataset.manualRest) {
      startRestTimer(Number(target.dataset.manualRest));
      return;
    }

    if (target.id === 'toggle-cardio-done') {
      const workout = DATA.workouts.find((w) => w.id === state.selectedWorkoutId);
      const draft = getDraftForWorkout(workout);
      draft.cardioDone = !draft.cardioDone;
      saveState();
      renderWorkout();
      return;
    }

    if (target.id === 'finish-workout-btn') {
      const workout = DATA.workouts.find((w) => w.id === state.selectedWorkoutId);
      const draft = getDraftForWorkout(workout);
      const completedCount = workout.exercises.reduce(
        (acc, ex) => acc + (draft.exercises[ex.id] || []).filter((s) => s.done).length,
        0
      );
      if (completedCount === 0 && !draft.cardioDone) {
        showToast('Check off at least 1 set before saving!');
        return;
      }
      const session = {
        id: `sess_${Date.now()}`,
        date: todayISO(),
        workoutId: workout.id,
        title: workout.title,
        cardioDone: !!draft.cardioDone,
        exercises: workout.exercises.map((ex) => ({
          id: ex.id,
          name: ex.name,
          sets: (draft.exercises[ex.id] || []).map((s) => ({ ...s }))
        }))
      };
      state.workoutHistory.unshift(session);
      delete state.draftWorkouts[workout.id];
      stopRestTimer();
      saveState();
      showToast('Workout saved! Great session.');
      switchTab('progress');
      return;
    }

    // Nutrition actions
    if (target.dataset.stapleFilter) {
      state.stapleFilter = target.dataset.stapleFilter;
      saveState();
      renderNutrition();
      return;
    }

    if (target.dataset.shiftDate) {
      state.selectedNutritionDate = shiftISO(state.selectedNutritionDate, Number(target.dataset.shiftDate));
      saveState();
      renderNutrition();
      return;
    }

    if (target.dataset.quickStaple) {
      const staple = state.staples.find((s) => s.id === target.dataset.quickStaple);
      if (!staple) return;
      const d = state.selectedNutritionDate || todayISO();
      state.mealsByDate[d] = state.mealsByDate[d] || [];
      state.mealsByDate[d].unshift({
        id: `meal_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name: staple.name,
        calories: staple.calories,
        protein: staple.protein,
        carbs: staple.carbs || 0,
        fats: staple.fats || 0
      });
      saveState();
      renderNutrition();
      showToast(`+${staple.protein}g P • ${staple.name}`);
      return;
    }

    if (target.dataset.deleteMeal) {
      const d = state.selectedNutritionDate || todayISO();
      state.mealsByDate[d] = (state.mealsByDate[d] || []).filter((m) => m.id !== target.dataset.deleteMeal);
      saveState();
      renderNutrition();
      return;
    }

    if (target.id === 'save-as-staple-btn') {
      const name = document.getElementById('meal-name')?.value.trim();
      const cal = Number(document.getElementById('meal-cal')?.value);
      const pro = Number(document.getElementById('meal-pro')?.value);
      const carb = Number(document.getElementById('meal-carb')?.value) || 0;
      const fat = Number(document.getElementById('meal-fat')?.value) || 0;
      if (!name || !cal) {
        showToast('Enter meal name and calories first');
        return;
      }
      state.staples.unshift({
        id: `custom_${Date.now()}`,
        name,
        calories: cal,
        protein: pro || 0,
        carbs: carb,
        fats: fat
      });
      saveState();
      renderNutrition();
      showToast(`Saved "${name}" to 1-tap staples!`);
      return;
    }

    // Progress delete session
    if (target.dataset.deleteSession) {
      state.workoutHistory = state.workoutHistory.filter((s) => s.id !== target.dataset.deleteSession);
      saveState();
      renderProgress();
      showToast('Session removed');
      return;
    }

    // Export & Reset
    if (target.id === 'export-btn') {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `recompos-backup-${todayISO()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Backup exported!');
      return;
    }

    if (target.id === 'reset-btn') {
      if (confirm('Reset all RecompOS workout, macro, and progress logs?')) {
        state = createDefaultState();
        saveState();
        renderCurrentView();
        showToast('All data reset');
      }
      return;
    }
  });

  // Live input updates for workout sets (no full re-render so keyboard stays open!)
  document.addEventListener('input', (e) => {
    const inp = e.target;
    if (inp.classList.contains('set-input') && inp.dataset.exId) {
      const workout = DATA.workouts.find((w) => w.id === state.selectedWorkoutId);
      const draft = getDraftForWorkout(workout);
      const idx = Number(inp.dataset.setIdx);
      const field = inp.dataset.field;
      if (draft.exercises[inp.dataset.exId] && draft.exercises[inp.dataset.exId][idx]) {
        draft.exercises[inp.dataset.exId][idx][field] = inp.value;
        saveState();
      }
    }
  });

  // Forms submission
  document.addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.target;

    if (form.id === 'custom-meal-form') {
      const name = document.getElementById('meal-name').value.trim();
      const cal = Number(document.getElementById('meal-cal').value) || 0;
      const pro = Number(document.getElementById('meal-pro').value) || 0;
      const carb = Number(document.getElementById('meal-carb').value) || 0;
      const fat = Number(document.getElementById('meal-fat').value) || 0;
      if (!name) return;
      const d = state.selectedNutritionDate || todayISO();
      state.mealsByDate[d] = state.mealsByDate[d] || [];
      state.mealsByDate[d].unshift({
        id: `meal_${Date.now()}`,
        name,
        calories: cal,
        protein: pro,
        carbs: carb,
        fats: fat
      });
      saveState();
      renderNutrition();
      showToast(`Logged ${name} (+${pro}g P)`);
      return;
    }

    if (form.id === 'weight-form') {
      const val = parseFloat(document.getElementById('weight-input').value);
      if (!val || val < 60 || val > 500) return;
      const d = todayISO();
      const idx = state.weights.findIndex((x) => x.date === d);
      if (idx >= 0) state.weights[idx].value = val;
      else state.weights.push({ date: d, value: val });
      saveState();
      renderProgress();
      showToast(`Logged ${val.toFixed(1)} lbs`);
      return;
    }

    if (form.id === 'waist-form') {
      const val = parseFloat(document.getElementById('waist-input').value);
      if (!val || val < 15 || val > 80) return;
      const d = todayISO();
      const idx = state.waists.findIndex((x) => x.date === d);
      if (idx >= 0) state.waists[idx].value = val;
      else state.waists.push({ date: d, value: val });
      saveState();
      renderProgress();
      showToast(`Logged ${val.toFixed(1)}" waist`);
      return;
    }

    if (form.id === 'settings-form') {
      state.settings.caloriesTarget = Number(document.getElementById('set-cal').value) || 2050;
      state.settings.proteinTarget = Number(document.getElementById('set-pro').value) || 135;
      state.settings.carbsTarget = Number(document.getElementById('set-carb').value) || 235;
      state.settings.fatsTarget = Number(document.getElementById('set-fat').value) || 60;
      state.settings.startDate = document.getElementById('set-start').value || todayISO();
      saveState();
      renderCurrentView();
      showToast('Targets updated!');
      return;
    }
  });

  // Backup file import
  document.addEventListener('change', (e) => {
    if (e.target.id === 'import-file' && e.target.files?.[0]) {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          if (!parsed || typeof parsed !== 'object' || !parsed.settings) {
            throw new Error('Invalid backup file');
          }
          state = { ...createDefaultState(), ...parsed };
          saveState();
          renderCurrentView();
          showToast('Backup restored!');
        } catch {
          showToast('Could not read backup file');
        }
      };
      reader.readAsText(e.target.files[0]);
    }
  });

  // Service Worker registration
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  // Initial Boot
  switchTab(state.activeTab || 'today');
})();
