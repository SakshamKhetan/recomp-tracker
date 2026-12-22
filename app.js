(() => {
  const STORAGE_KEY = 'recompos_state_v1';
  const DATA = window.RECOMP_DATA;

  // ---------- Date & Format Helpers ----------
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

  const getCurrentWeekDates = () => {
    const now = new Date();
    const dayOfWeek = (now.getDay() + 6) % 7; // Mon=0 ... Sun=6
    const mondayISO = shiftISO(todayISO(), -dayOfWeek);
    const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return labels.map((label, i) => ({ label, iso: shiftISO(mondayISO, i) }));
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

  const parseRepBounds = (repRange) => {
    const matches = String(repRange || '').match(/\d+/g);
    if (!matches || !matches.length) return { min: 10, max: 10 };
    return {
      min: Number(matches[0]),
      max: Number(matches[matches.length - 1])
    };
  };

  // ---------- Ephemeral UI State ----------
  let lastKnownToday = todayISO();
  let stapleSearchQuery = '';
  let lastSavedRecap = null;
  const uiOpen = {
    todayLineup: false,
    warmup: false,
    wrapToday: false,
    wrapWorkout: false,
    mealTpl_0: true,
    mealTpl_1: false
  };
  let confirmResetArmed = false;
  let confirmDiscardArmed = false;

  // Ephemeral AI Food Scanner & Live Camera Form Coach state
  const aiFoodState = {
    inputText: '',
    loading: false,
    error: '',
    photoPreviewUrl: '',
    result: null,
    sourceLabel: '',
    manualOpen: false
  };
  let nutritionSubTab = 'log'; // 'log' | 'staples' | 'plans'

  const AI_DAILY_LIMITS = { food: 15, form: 15, maxAutoLoopChecks: 4 };

  const formCoach = {
    open: false,
    exercise: null,
    facingMode: 'user',
    stream: null,
    analyzing: false,
    autoLoop: false,
    autoChecksLeft: 0,
    autoTimer: null,
    voiceEnabled: true,
    error: '',
    feedback: null
  };

  // ---------- Persistent State ----------
  function createDefaultState() {
    return {
      staplesVersion: DATA.staplesVersion || 3,
      settings: { ...DATA.defaultSettings, startDate: todayISO() },
      staples: DATA.defaultStaples.map((s) => ({ ...s })),
      stapleFilter: 'all',
      portionMult: 1,
      activeTab: 'today',
      selectedWorkoutId: 'upper-a',
      selectedNutritionDate: todayISO(),
      selectedProgressLift: '',
      lastBackupDate: null,
      exerciseNotes: {},
      ai: { geminiApiKey: '' },
      aiUsageByDate: {},
      calendar: {
        tripsUrl: '',
        scheduleUrl: '',
        manualTrips: [],
        syncedData: null,
        lastSyncMs: 0,
        lastError: '',
        travelOverrideDate: null
      },
      draftWorkouts: {},
      workoutHistory: [],
      mealsByDate: {},
      habitsByDate: {},
      waterByDate: {},
      footByDate: {},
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
        staplesVersion: DATA.staplesVersion || 3,
        selectedNutritionDate: todayISO(),
        portionMult: parsed.portionMult || 1,
        exerciseNotes: parsed.exerciseNotes || {},
        waterByDate: parsed.waterByDate || {},
        ai: { ...base.ai, ...(parsed.ai || {}) },
        aiUsageByDate: parsed.aiUsageByDate || {},
        calendar: { ...base.calendar, ...(parsed.calendar || {}) },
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
    toastTimer = setTimeout(() => el.classList.add('hidden'), 2400);
  }

  // ---------- iOS-Safe Shared Web Audio ----------
  let sharedAudioCtx = null;
  function unlockAudio() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!sharedAudioCtx) sharedAudioCtx = new AudioCtx();
      if (sharedAudioCtx.state === 'suspended') sharedAudioCtx.resume();
    } catch {
      // Ignore if unavailable
    }
  }

  function playChime() {
    try {
      unlockAudio();
      if (!sharedAudioCtx) return;
      const now = sharedAudioCtx.currentTime;
      [660, 880, 1100].forEach((freq, i) => {
        const osc = sharedAudioCtx.createOscillator();
        const gain = sharedAudioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.14);
        gain.gain.setValueAtTime(0.001, now + i * 0.14);
        gain.gain.exponentialRampToValueAtTime(0.18, now + i * 0.14 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.14 + 0.26);
        osc.connect(gain);
        gain.connect(sharedAudioCtx.destination);
        osc.start(now + i * 0.14);
        osc.stop(now + i * 0.14 + 0.28);
      });
    } catch {
      // Ignore audio errors on muted devices
    }
  }

  // ---------- Rest / Hold Timer (Wall-Clock Accurate) ----------
  const restTimer = {
    label: 'REST TIMER',
    totalSec: 90,
    endAt: null,
    intervalId: null
  };

  function startRestTimer(seconds, label = 'REST TIMER') {
    unlockAudio();
    restTimer.label = label;
    restTimer.totalSec = Math.max(10, seconds);
    restTimer.endAt = Date.now() + restTimer.totalSec * 1000;
    const bar = document.getElementById('rest-timer-bar');
    bar.querySelector('.rest-label').textContent = label;
    bar.classList.remove('hidden');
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
      const doneLbl = restTimer.label === 'HOLD TIMER' ? 'Hold complete!' : 'Rest complete — ready for next set!';
      stopRestTimer();
      playChime();
      showToast(doneLbl);
      return;
    }
    display.textContent = formatMMSS(remSec);
    const pct = Math.max(0, Math.min(100, (remSec / restTimer.totalSec) * 100));
    fill.style.width = `${pct}%`;
  }

  // ---------- Interactive Zone 2 Cardio Timer ----------
  const cardioTimer = {
    workoutId: null,
    remainingSec: 0,
    endAt: null,
    running: false,
    intervalId: null
  };

  function getCardioRemainingSec(workout) {
    if (!workout || !workout.cardioFinisher) return 0;
    if (cardioTimer.workoutId !== workout.id) {
      return workout.cardioFinisher.durationMin * 60;
    }
    if (cardioTimer.running && cardioTimer.endAt) {
      return Math.max(0, (cardioTimer.endAt - Date.now()) / 1000);
    }
    return cardioTimer.remainingSec;
  }

  function toggleCardioTimer(workout) {
    if (!workout || !workout.cardioFinisher) return;
    unlockAudio();
    if (cardioTimer.workoutId !== workout.id) {
      clearInterval(cardioTimer.intervalId);
      cardioTimer.workoutId = workout.id;
      cardioTimer.remainingSec = workout.cardioFinisher.durationMin * 60;
      cardioTimer.running = false;
      cardioTimer.endAt = null;
    }
    if (cardioTimer.running) {
      cardioTimer.remainingSec = Math.max(0, (cardioTimer.endAt - Date.now()) / 1000);
      cardioTimer.running = false;
      cardioTimer.endAt = null;
      clearInterval(cardioTimer.intervalId);
    } else {
      if (cardioTimer.remainingSec <= 1) {
        cardioTimer.remainingSec = workout.cardioFinisher.durationMin * 60;
      }
      cardioTimer.running = true;
      cardioTimer.endAt = Date.now() + cardioTimer.remainingSec * 1000;
      clearInterval(cardioTimer.intervalId);
      cardioTimer.intervalId = setInterval(updateCardioTimerUI, 300);
    }
    renderWorkout();
  }

  function resetCardioTimer(workout) {
    if (!workout || !workout.cardioFinisher) return;
    clearInterval(cardioTimer.intervalId);
    cardioTimer.workoutId = workout.id;
    cardioTimer.remainingSec = workout.cardioFinisher.durationMin * 60;
    cardioTimer.running = false;
    cardioTimer.endAt = null;
    renderWorkout();
  }

  function updateCardioTimerUI() {
    if (!cardioTimer.running || !cardioTimer.endAt) return;
    const rem = (cardioTimer.endAt - Date.now()) / 1000;
    const el = document.getElementById('cardio-timer-display');
    if (rem <= 0) {
      clearInterval(cardioTimer.intervalId);
      cardioTimer.running = false;
      cardioTimer.remainingSec = 0;
      cardioTimer.endAt = null;
      const workout = DATA.workouts.find((w) => w.id === cardioTimer.workoutId);
      if (workout) {
        const draft = getDraftForWorkout(workout);
        draft.cardioDone = true;
        saveState();
      }
      playChime();
      showToast('Zone 2 Cardio complete! Marked done.');
      if (state.activeTab === 'workout') renderWorkout();
      return;
    }
    if (el) el.textContent = formatMMSS(rem);
  }

  // ---------- Live Elapsed Session Clock ----------
  setInterval(() => {
    const el = document.getElementById('elapsed-clock');
    if (!el) return;
    const draft = state.draftWorkouts[state.selectedWorkoutId];
    if (draft && draft.startedAt) {
      el.textContent = `${formatMMSS((Date.now() - draft.startedAt) / 1000)} elapsed`;
    }
  }, 1000);

  // ---------- Derived Helpers ----------
  function getCurrentWeek() {
    const start = state.settings.startDate || todayISO();
    const [sy, sm, sd] = start.split('-').map(Number);
    const [ty, tm, td] = todayISO().split('-').map(Number);
    const diffDays = Math.floor((new Date(ty, tm - 1, td) - new Date(sy, sm - 1, sd)) / 86400000);
    return Math.max(1, Math.floor(Math.max(0, diffDays) / 7) + 1);
  }

  function getTodayFootScore() {
    return state.footByDate[todayISO()] || 0;
  }

  function getNextRecommendedWorkout() {
    const coreIds = ['upper-a', 'lower-a', 'upper-b', 'lower-b'];
    const lastCore = state.workoutHistory.find((w) => coreIds.includes(w.workoutId));
    if (!lastCore) return DATA.workouts[0];
    const idx = coreIds.indexOf(lastCore.workoutId);
    const nextId = coreIds[(idx + 1) % coreIds.length];
    return DATA.workouts.find((w) => w.id === nextId) || DATA.workouts[0];
  }

  function getInProgressWorkoutInfo() {
    for (const w of DATA.workouts) {
      const draft = state.draftWorkouts[w.id];
      if (!draft) continue;
      const resolved = w.exercises.map((b) => resolveExercise(b, draft));
      const doneSets = resolved.reduce((acc, ex) => acc + (draft.exercises?.[ex.id] || []).filter((s) => s.done).length, 0);
      const totalSets = resolved.reduce((acc, ex) => acc + (draft.exercises?.[ex.id]?.length || 0), 0);
      if (doneSets > 0) {
        return { workout: w, doneSets, totalSets, startedAt: draft.startedAt };
      }
    }
    return null;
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

  function getProgressionNudge(ex) {
    if (ex.weightMode === 'bodyweight' || ex.weightMode === 'cardio') return null;
    const { max } = parseRepBounds(ex.repRange);
    const prev = getLastExerciseLog(ex.id);
    if (!prev) return null;
    const completed = prev.filter((s) => s.done && Number(s.weight) > 0 && Number(s.reps) > 0);
    if (completed.length < 2) return null;
    if (!completed.every((s) => Number(s.reps) >= max)) return null;
    if (ex.weightMode === 'assisted') return '🔥 -5 lb assist ready';
    if (ex.weightMode === 'per_hand') return '🔥 +2.5–5 lb/hand ready';
    return '🔥 +5 lbs ready';
  }

  function resolveExercise(baseEx, draft) {
    const isSwapped = !!(draft && draft.swaps && draft.swaps[baseEx.id] && baseEx.swap);
    if (!isSwapped) {
      return { ...baseEx, baseId: baseEx.id, isSwapped: false };
    }
    return {
      ...baseEx,
      ...baseEx.swap,
      baseId: baseEx.id,
      sets: baseEx.sets,
      isSwapped: true
    };
  }

  function getWeightColumnMeta(weightMode) {
    switch (weightMode) {
      case 'per_hand': return { col: 'lb/ea', repCol: 'Reps', volMult: 2 };
      case 'assisted': return { col: 'assist', repCol: 'Reps', volMult: 0 };
      case 'bodyweight': return { col: 'Load', repCol: 'Reps', volMult: 0 };
      case 'cardio': return { col: 'Lvl', repCol: 'Min', volMult: 0 };
      default: return { col: 'lbs', repCol: 'Reps', volMult: 1 };
    }
  }

  function getDraftForWorkout(workout) {
    let draft = state.draftWorkouts[workout.id];
    const targetSetsFor = (ex) => (state.settings.tonightLightMode && ex.sets > 2 ? 2 : ex.sets);

    if (!draft) {
      draft = {
        startedAt: null,
        warmupDone: {},
        swaps: {},
        footOverride: {},
        cardioDone: false,
        exercises: {}
      };
      state.draftWorkouts[workout.id] = draft;
    }
    draft.swaps = draft.swaps || {};
    draft.footOverride = draft.footOverride || {};
    draft.warmupDone = draft.warmupDone || {};
    draft.exercises = draft.exercises || {};

    workout.exercises.forEach((baseEx) => {
      const ex = resolveExercise(baseEx, draft);
      const desired = targetSetsFor(ex);
      if (!draft.exercises[ex.id]) {
        const prev = getLastExerciseLog(ex.id);
        draft.exercises[ex.id] = Array.from({ length: desired }, (_, idx) => ({
          weight: prev && prev[idx] && prev[idx].weight ? prev[idx].weight : '',
          reps: '',
          done: false
        }));
      } else {
        const arr = draft.exercises[ex.id];
        const anyDone = arr.some((s) => s.done || s.reps !== '');
        if (!anyDone && arr.length !== desired) {
          const prev = getLastExerciseLog(ex.id);
          draft.exercises[ex.id] = Array.from({ length: desired }, (_, idx) => ({
            weight: prev && prev[idx] && prev[idx].weight ? prev[idx].weight : (arr[idx]?.weight || ''),
            reps: '',
            done: false
          }));
        }
      }
    });
    return draft;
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
    const minDate = getCurrentWeekDates()[0].iso;
    return state.workoutHistory.filter((w) => w.date >= minDate).length;
  }

  function getRollingWeightAvg(days = 7) {
    if (!state.weights.length) return null;
    const sorted = [...state.weights].sort((a, b) => a.date.localeCompare(b.date));
    const recent = sorted.slice(-days);
    return recent.reduce((acc, x) => acc + Number(x.value), 0) / recent.length;
  }

  function getLoggedLiftsMap() {
    const map = new Map();
    [...state.workoutHistory].reverse().forEach((sess) => {
      (sess.exercises || []).forEach((ex) => {
        if (ex.weightMode === 'bodyweight' || ex.weightMode === 'cardio') return;
        const doneSets = (ex.sets || []).filter((s) => s.done && Number(s.weight) > 0);
        if (!doneSets.length) return;
        const bestW = ex.weightMode === 'assisted'
          ? Math.min(...doneSets.map((s) => Number(s.weight)))
          : Math.max(...doneSets.map((s) => Number(s.weight)));
        if (!map.has(ex.id)) map.set(ex.id, { id: ex.id, name: ex.name, unit: ex.weightMode === 'per_hand' ? 'lb/ea' : 'lbs', points: [] });
        map.get(ex.id).points.push({ date: sess.date, value: bestW });
      });
    });
    return map;
  }

  function calcSessionVolume(session) {
    return (session.exercises || []).reduce((acc, ex) => {
      const mult = ex.weightMode === 'per_hand' ? 2 : (ex.weightMode === 'bodyweight' || ex.weightMode === 'assisted' || ex.weightMode === 'cardio' ? 0 : 1);
      return acc + (ex.sets || []).reduce((a, x) => a + (x.done ? (Number(x.weight) || 0) * mult * (Number(x.reps) || 0) : 0), 0);
    }, 0);
  }

  // ---------- Calendar Sync & Travel Mode Helpers ----------
  function getActiveTripForDate(iso) {
    const cal = state.calendar || {};
    // Check manual trips first
    for (const t of cal.manualTrips || []) {
      if (iso >= t.startDate && iso <= t.endDate) {
        return {
          title: t.title || 'Trip',
          startDate: t.startDate,
          endDate: t.endDate,
          returnDate: shiftISO(t.endDate, 1),
          source: 'manual'
        };
      }
    }
    // Check synced calendar active/upcoming trips
    const synced = cal.syncedData;
    if (synced) {
      if (synced.activeTrip && iso >= synced.activeTrip.startDate && iso <= synced.activeTrip.endDate) {
        return { ...synced.activeTrip, source: 'calendar' };
      }
      for (const t of synced.upcomingTrips || []) {
        if (iso >= t.startDate && iso <= t.endDate) {
          return { ...t, source: 'calendar' };
        }
      }
    }
    return null;
  }

  function isTravelModeActiveToday() {
    const today = todayISO();
    if (state.calendar?.travelOverrideDate === today) return false;
    return !!getActiveTripForDate(today);
  }

  let calendarSyncInFlight = false;
  async function syncAppleCalendar(manualTrigger = false) {
    const cal = state.calendar;
    if (!cal || (!cal.tripsUrl && !cal.scheduleUrl)) return;
    if (calendarSyncInFlight) return;
    if (!manualTrigger && cal.lastSyncMs && Date.now() - cal.lastSyncMs < 15 * 60 * 1000) return;

    calendarSyncInFlight = true;
    try {
      const params = new URLSearchParams({
        today: todayISO(),
        tzOffset: String(new Date().getTimezoneOffset())
      });
      if (cal.tripsUrl) params.set('tripsUrl', cal.tripsUrl);
      if (cal.scheduleUrl) params.set('scheduleUrl', cal.scheduleUrl);

      const res = await fetch(`./api/calendar?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Sync failed');

      cal.syncedData = data;
      cal.lastSyncMs = Date.now();
      cal.lastError = '';
      saveState();
      if (manualTrigger) {
        const msg = data.activeTrip
          ? `Synced! Travel Mode active (${data.activeTrip.title})`
          : data.suggestedSlot
            ? `Synced! Free gym slot: ${data.suggestedSlot.label}`
            : 'Calendar synced!';
        showToast(msg);
      }
      renderCurrentView();
    } catch (err) {
      cal.lastError = err.message || 'Could not reach calendar feed';
      saveState();
      if (manualTrigger) showToast(`Sync error: ${cal.lastError}`);
      if (state.activeTab === 'plan') renderPlan();
    } finally {
      calendarSyncInFlight = false;
    }
  }

  function exportWorkoutToAppleCalendar(workout) {
    const today = todayISO();
    const slot = state.calendar?.syncedData?.todayIso === today
      ? state.calendar.syncedData.suggestedSlot
      : null;
    const startMin = slot ? slot.startMin : 18 * 60 + 30; // Default 6:30 PM
    const endMin = slot ? slot.endMin : startMin + 70;

    const toIcsLocal = (iso, mins) => {
      const clean = iso.replace(/-/g, '');
      const hh = String(Math.floor(mins / 60)).padStart(2, '0');
      const mm = String(mins % 60).padStart(2, '0');
      return `${clean}T${hh}${mm}00`;
    };

    const descLines = [
      `${workout.subtitle}`,
      ...workout.exercises.map((ex, i) => `${i + 1}. ${ex.name} (${ex.sets}x${ex.repRange})`),
      workout.cardioFinisher ? `Finisher: ${workout.cardioFinisher.name} (${workout.cardioFinisher.durationMin} min)` : ''
    ].filter(Boolean).join('\\n');

    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//RecompOS//Workout Scheduler//EN',
      'BEGIN:VEVENT',
      `UID:recompos-${workout.id}-${today}@recompos`,
      `DTSTAMP:${toIcsLocal(today, startMin)}`,
      `DTSTART:${toIcsLocal(today, startMin)}`,
      `DTEND:${toIcsLocal(today, endMin)}`,
      `SUMMARY:RecompOS: ${workout.title}`,
      `DESCRIPTION:${descLines}`,
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `recompos-${workout.id}-${today}.ics`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Calendar invite downloaded — tap to add in Apple Calendar!');
  }

  // ---------- AI Daily Budget Guardrails ----------
  function getTodayAiUsage() {
    const d = todayISO();
    state.aiUsageByDate = state.aiUsageByDate || {};
    state.aiUsageByDate[d] = state.aiUsageByDate[d] || { food: 0, form: 0 };
    return state.aiUsageByDate[d];
  }

  function recordAiCall(kind) {
    const usage = getTodayAiUsage();
    usage[kind] = (usage[kind] || 0) + 1;
    saveState();
  }

  // ---------- AI Smart Food & Photo/Label Scanner + Live Camera Form Coach ----------
  function compressImageFile(file, maxDim = 1024, quality = 0.78) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const objUrl = URL.createObjectURL(file);
      img.onload = () => {
        try {
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            const scale = maxDim / Math.max(width, height);
            width = Math.round(width * scale);
            height = Math.round(height * scale);
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL('image/jpeg', quality);
          const base64 = dataUrl.split(',')[1] || '';
          resolve({ base64, dataUrl, mimeType: 'image/jpeg' });
        } catch (err) {
          reject(err);
        } finally {
          URL.revokeObjectURL(objUrl);
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(objUrl);
        reject(new Error('Could not read photo'));
      };
      img.src = objUrl;
    });
  }

  function estimateFoodOffline(rawText) {
    const text = String(rawText || '').trim();
    if (!text) return null;
    const segments = text.split(/(?:\+|,|&|\band\b|\bwith\b)/i).map((s) => s.trim()).filter(Boolean);
    const db = DATA.offlineFoodDb || [];
    let totalCal = 0;
    let totalPro = 0;
    let totalCarb = 0;
    let totalFat = 0;
    const matchedNames = [];

    for (const seg of segments) {
      const lower = seg.toLowerCase();
      // Parse quantity multiplier (e.g., "2 rotis", "1.5 cups", "half bowl", "200g")
      let mult = 1;
      if (/\bhalf\b|\b1\/2\b/.test(lower)) mult = 0.5;
      else {
        const gramMatch = lower.match(/(\d+(?:\.\d+)?)\s*(?:g|gm|grams)\b/);
        const qtyMatch = lower.match(/(?:^|\s)(\d+(?:\.\d+)?)\s*(?:cups?|katoris?|bowls?|pcs?|pieces?|rotis?|phulkas?|chapatis?|eggs?|whites?|idlis?|dosas?|parathas?|naans?|chillas?|scoops?|tbsp|tsp|bananas?|\b)/);
        if (gramMatch) {
          mult = Math.max(0.2, Number(gramMatch[1]) / 100);
        } else if (qtyMatch) {
          mult = Math.max(0.25, Math.min(10, Number(qtyMatch[1])));
        }
      }

      // Find longest matching key
      let best = null;
      let bestLen = 0;
      for (const item of db) {
        for (const k of item.keys) {
          if (lower.includes(k) && k.length > bestLen) {
            best = item;
            bestLen = k.length;
          }
        }
      }
      if (best) {
        totalCal += Math.round(best.calories * mult);
        totalPro += Math.round(best.protein * mult);
        totalCarb += Math.round(best.carbs * mult);
        totalFat += Math.round(best.fats * mult);
        matchedNames.push(`${seg} (${best.unit})`);
      }
    }

    if (!matchedNames.length) return null;
    return {
      name: text.charAt(0).toUpperCase() + text.slice(1),
      calories: totalCal,
      protein: totalPro,
      carbs: totalCarb,
      fats: totalFat,
      servingNote: `Offline estimate based on: ${matchedNames.join(' + ')}. Add a Gemini key in Plan for exact AI & photo scanning.`,
      detectedType: 'text',
      confidence: 'medium'
    };
  }

  function applyEstimateToCustomForm(est) {
    if (!est) return;
    const setVal = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.value = val;
    };
    setVal('meal-name', est.name || '');
    setVal('meal-cal', est.calories || 0);
    setVal('meal-pro', est.protein || 0);
    setVal('meal-carb', est.carbs || 0);
    setVal('meal-fat', est.fats || 0);
  }

  async function runAiFoodEstimate({ text = '', file = null }) {
    const usage = getTodayAiUsage();
    if (usage.food >= AI_DAILY_LIMITS.food) {
      if (!file && text) {
        const offline = estimateFoodOffline(text);
        if (offline) {
          aiFoodState.result = offline;
          aiFoodState.sourceLabel = 'Offline Limit Fallback';
          aiFoodState.error = `Daily Gemini food limit reached (${AI_DAILY_LIMITS.food}/day) — used free offline lookup.`;
          renderNutrition();
          applyEstimateToCustomForm(offline);
          return;
        }
      }
      aiFoodState.error = `Strict daily limit reached (${AI_DAILY_LIMITS.food}/${AI_DAILY_LIMITS.food} Food AI calls today). Resets tomorrow!`;
      renderNutrition();
      return;
    }

    aiFoodState.loading = true;
    aiFoodState.error = '';
    aiFoodState.result = null;
    aiFoodState.inputText = text;
    if (file) {
      try {
        const compressed = await compressImageFile(file, 800, 0.72);
        aiFoodState.photoPreviewUrl = compressed.dataUrl;
        aiFoodState._pendingImage = compressed;
      } catch (err) {
        aiFoodState.loading = false;
        aiFoodState.error = err.message || 'Could not process photo';
        renderNutrition();
        return;
      }
    } else {
      aiFoodState._pendingImage = null;
      aiFoodState.photoPreviewUrl = '';
    }
    renderNutrition();

    const headers = { 'Content-Type': 'application/json' };
    if (state.ai?.geminiApiKey) headers['x-gemini-key'] = state.ai.geminiApiKey;

    try {
      const res = await fetch('./api/analyze-food', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          text,
          imageBase64: aiFoodState._pendingImage ? aiFoodState._pendingImage.base64 : '',
          mimeType: aiFoodState._pendingImage ? aiFoodState._pendingImage.mimeType : 'image/jpeg'
        })
      });
      const data = await res.json();
      if (res.ok && data.estimate) {
        recordAiCall('food');
        aiFoodState.result = data.estimate;
        aiFoodState.sourceLabel = 'Gemini 3.5 Flash Lite';
        aiFoodState.manualOpen = true;
        aiFoodState.loading = false;
        renderNutrition();
        applyEstimateToCustomForm(data.estimate);
        showToast('Macros estimated with Gemini!');
        return;
      }

      // If text-only and no API key / offline, use built-in Indian food lookup seamlessly
      if (!file && text) {
        const offline = estimateFoodOffline(text);
        if (offline) {
          aiFoodState.result = offline;
          aiFoodState.sourceLabel = 'Instant Indian Lookup';
          aiFoodState.manualOpen = true;
          aiFoodState.loading = false;
          renderNutrition();
          applyEstimateToCustomForm(offline);
          showToast('Auto-filled rough Indian macro estimate!');
          return;
        }
      }
      throw new Error(data.error || 'Could not estimate food');
    } catch (err) {
      if (!file && text) {
        const offline = estimateFoodOffline(text);
        if (offline) {
          aiFoodState.result = offline;
          aiFoodState.sourceLabel = 'Instant Indian Lookup';
          aiFoodState.manualOpen = true;
          aiFoodState.loading = false;
          renderNutrition();
          applyEstimateToCustomForm(offline);
          return;
        }
      }
      aiFoodState.loading = false;
      aiFoodState.error = err.message || 'Could not reach Gemini AI';
      renderNutrition();
    }
  }

  // ---------- Live AI Camera Form Coach ----------
  function speakCoachCue(text) {
    if (!formCoach.voiceEnabled || !text || !window.speechSynthesis) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 1.05;
      window.speechSynthesis.speak(u);
    } catch {
      // Ignore speech errors
    }
  }

  function stopFormCoachCamera() {
    if (formCoach.autoTimer) {
      clearInterval(formCoach.autoTimer);
      formCoach.autoTimer = null;
    }
    formCoach.autoLoop = false;
    if (formCoach.stream) {
      formCoach.stream.getTracks().forEach((t) => t.stop());
      formCoach.stream = null;
    }
  }

  async function startFormCoachStream() {
    stopFormCoachCamera();
    formCoach.error = '';
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera access requires Safari on HTTPS.');
      }
      formCoach.stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: formCoach.facingMode, width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false
      });
      renderFormCoachModal();
      const vid = document.getElementById('coach-video-el');
      if (vid && formCoach.stream) {
        vid.srcObject = formCoach.stream;
        vid.play().catch(() => {});
      }
    } catch (err) {
      formCoach.error = err.message || 'Could not start camera. Allow camera permission in Safari.';
      renderFormCoachModal();
    }
  }

  function openFormCoach(ex) {
    formCoach.open = true;
    formCoach.exercise = ex;
    formCoach.feedback = null;
    formCoach.error = '';
    renderFormCoachModal();
    startFormCoachStream();
  }

  function closeFormCoach() {
    stopFormCoachCamera();
    formCoach.open = false;
    formCoach.exercise = null;
    const root = document.getElementById('form-coach-root');
    if (root) root.remove();
  }

  function snapVideoFrameBase64() {
    const vid = document.getElementById('coach-video-el');
    if (!vid || !vid.videoWidth) return null;
    const w = Math.min(512, vid.videoWidth);
    const h = Math.round((w / vid.videoWidth) * vid.videoHeight);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    canvas.getContext('2d').drawImage(vid, 0, 0, w, h);
    return canvas.toDataURL('image/jpeg', 0.62).split(',')[1] || null;
  }

  async function captureRepAndAnalyze() {
    if (formCoach.analyzing || !formCoach.exercise) return;
    const usage = getTodayAiUsage();
    if (usage.form >= AI_DAILY_LIMITS.form) {
      formCoach.error = `Strict daily limit reached (${AI_DAILY_LIMITS.form}/${AI_DAILY_LIMITS.form} Form AI checks today). Resets tomorrow!`;
      if (formCoach.autoLoop) {
        clearInterval(formCoach.autoTimer);
        formCoach.autoTimer = null;
        formCoach.autoLoop = false;
      }
      renderFormCoachModal();
      return;
    }

    formCoach.analyzing = true;
    formCoach.error = '';
    renderFormCoachModal();

    try {
      const frames = [];
      const f1 = snapVideoFrameBase64();
      if (f1) frames.push(f1);
      await new Promise((r) => setTimeout(r, 850));
      if (!formCoach.open) return;
      const f2 = snapVideoFrameBase64();
      if (f2) frames.push(f2);
      await new Promise((r) => setTimeout(r, 850));
      if (!formCoach.open) return;
      const f3 = snapVideoFrameBase64();
      if (f3) frames.push(f3);

      if (!frames.length) throw new Error('Camera not ready yet — wait 1 second and try again.');

      const headers = { 'Content-Type': 'application/json' };
      if (state.ai?.geminiApiKey) headers['x-gemini-key'] = state.ai.geminiApiKey;

      const res = await fetch('./api/form-check', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          exerciseName: formCoach.exercise.name,
          cue: formCoach.exercise.cue || '',
          frames
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not analyze posture');

      recordAiCall('form');
      formCoach.feedback = data.feedback;
      speakCoachCue(data.feedback.spokenCue);
    } catch (err) {
      formCoach.error = err.message || 'Form check failed';
      if (formCoach.autoLoop) {
        clearInterval(formCoach.autoTimer);
        formCoach.autoTimer = null;
        formCoach.autoLoop = false;
      }
    } finally {
      formCoach.analyzing = false;
      if (formCoach.open) renderFormCoachModal();
    }
  }

  function renderFormCoachModal() {
    let root = document.getElementById('form-coach-root');
    if (!formCoach.open || !formCoach.exercise) {
      if (root) root.remove();
      return;
    }
    if (!root) {
      root = document.createElement('div');
      root.id = 'form-coach-root';
      document.body.appendChild(root);
    }
    const ex = formCoach.exercise;
    const fb = formCoach.feedback;
    const formUsed = getTodayAiUsage().form || 0;
    const verdictLabels = { good: '✓ Form Looks Solid', tweak: '⚡ Minor Tweak', fix: '⚠ Fix Posture', reposition: '📷 Reposition Camera' };

    root.innerHTML = `
      <div class="coach-overlay">
        <div class="coach-sheet">
          <div class="row-between">
            <div>
              <div class="card-eyebrow" style="margin:0;">🎥 Gemini AI Live Form Coach • ${formUsed}/${AI_DAILY_LIMITS.form} today</div>
              <h3 style="margin:3px 0 0;font-size:16px;">${esc(ex.name)}</h3>
            </div>
            <button type="button" class="icon-btn" id="close-coach-btn" aria-label="Close">✕</button>
          </div>
          <video id="coach-video-el" class="coach-video" autoplay playsinline muted></video>
          <div class="row-gap" style="flex-wrap:wrap;">
            <button type="button" class="btn btn-primary" id="coach-capture-btn" style="flex:1;" ${formCoach.analyzing ? 'disabled' : ''}>
              ${formCoach.analyzing ? 'Analyzing 3s Rep…' : 'Capture 3s Rep & Check Form'}
            </button>
            <button type="button" class="btn btn-secondary btn-sm" id="coach-flip-btn">🔄 Flip</button>
          </div>
          <div class="row-gap" style="flex-wrap:wrap;">
            <button type="button" class="btn btn-secondary btn-sm" id="coach-autoloop-btn" style="flex:1;">
              ${formCoach.autoLoop ? `⏹ Stop Auto-Coach (${formCoach.autoChecksLeft} left)` : `▶ Auto-Coach (Max ${AI_DAILY_LIMITS.maxAutoLoopChecks} checks)`}
            </button>
            <button type="button" class="btn btn-secondary btn-sm" id="coach-voice-btn">
              ${formCoach.voiceEnabled ? '🔊 Voice ON' : '🔇 Voice OFF'}
            </button>
          </div>
          ${formCoach.error ? `<div class="alert-banner" style="padding:9px 11px;font-size:12.5px;">${esc(formCoach.error)}</div>` : ''}
          ${fb ? `
            <div class="coach-result ${esc(fb.verdict)}">
              <div class="row-between" style="margin-bottom:6px;">
                <strong style="font-size:13.5px;">${esc(verdictLabels[fb.verdict] || 'Feedback')}</strong>
              </div>
              <p style="margin:0 0 8px;font-size:13.5px;color:var(--cyan);">"${esc(fb.spokenCue)}"</p>
              ${fb.goodPoints?.length ? `<div class="small" style="color:var(--mint);margin-bottom:4px;"><strong>Good:</strong> ${esc(fb.goodPoints.join(' • '))}</div>` : ''}
              ${fb.fixes?.length ? `<div class="small" style="color:var(--amber);"><strong>Fix:</strong> ${esc(fb.fixes.join(' • '))}</div>` : ''}
            </div>
          ` : `<p class="small muted" style="margin:0;">Prop your iPhone up so your full torso/movement is visible, then tap Capture (or Hands-Free Auto-Coach) to get spoken posture feedback from Gemini.</p>`}
          <button type="button" class="btn btn-secondary btn-sm" id="copy-gemini-live-prompt">
            📋 Copy Prompt for Native Gemini Live Video App
          </button>
        </div>
      </div>
    `;

    // Re-attach live stream after re-render
    const vid = document.getElementById('coach-video-el');
    if (vid && formCoach.stream) {
      vid.srcObject = formCoach.stream;
      vid.play().catch(() => {});
    }
  }

  // ---------- Header & Tabs ----------
  function updateHeader() {
    const titles = {
      today: ['Today', new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })],
      workout: ['Workout', 'Smart auto-fill • swaps • timers'],
      nutrition: ['Macros', `Target: ${state.settings.caloriesTarget} kcal • ${state.settings.proteinTarget}g protein`],
      progress: ['Progress', 'Recomp trends, macros & lifts'],
      plan: ['Plan & Settings', `RecompOS v${DATA.appVersion} • FAQ & backup`]
    };
    const [t, sub] = titles[state.activeTab] || titles.today;
    document.getElementById('header-title').textContent = t;
    document.getElementById('header-subtitle').textContent = sub;
    document.getElementById('header-pill').textContent = `Week ${getCurrentWeek()} • ${getWeeklyWorkoutsCount()}/4 lifts`;
  }

  function switchTab(tabId) {
    state.activeTab = tabId;
    confirmResetArmed = false;
    confirmDiscardArmed = false;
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
    const activeTrip = getActiveTripForDate(today);
    const inTravelMode = isTravelModeActiveToday();
    const inProgress = getInProgressWorkoutInfo();
    const nextW = inProgress ? inProgress.workout : getNextRecommendedWorkout();
    const macros = getDayMacros(today);
    const habits = state.habitsByDate[today] || {};
    const waterMl = state.waterByDate[today] || 0;
    const waterTarget = state.settings.waterTargetMl || 3000;
    const waterPct = Math.min(100, Math.round((waterMl / waterTarget) * 100));
    const footScore = getTodayFootScore();
    const calPct = Math.min(100, Math.round((macros.calories / state.settings.caloriesTarget) * 100));
    const proPct = Math.min(100, Math.round((macros.protein / state.settings.proteinTarget) * 100));
    const proLeft = Math.max(0, state.settings.proteinTarget - macros.protein);
    const calLeft = Math.max(0, state.settings.caloriesTarget - macros.calories);
    const week = getCurrentWeek();
    const workedOutToday = state.workoutHistory.some((w) => w.date === today);

    const syncedToday = state.calendar?.syncedData?.todayIso === today ? state.calendar.syncedData : null;
    const suggestedSlot = syncedToday?.suggestedSlot || null;
    const todayEvents = syncedToday?.todayEvents || [];
    const upcomingTrip = (state.calendar?.manualTrips || [])
      .concat(state.calendar?.syncedData?.upcomingTrips || [])
      .filter((t) => t.startDate > today)
      .sort((a, b) => a.startDate.localeCompare(b.startDate))[0] || null;

    const weekDays = getCurrentWeekDates();
    const liftDatesSet = new Set(state.workoutHistory.map((w) => w.date));

    if (inTravelMode && activeTrip) {
      el.innerHTML = `
        <div class="card travel-hero">
          <div class="card-eyebrow" style="color:var(--violet);">✈️ Travel Mode Active (${activeTrip.source === 'calendar' ? 'Apple Calendar Sync' : 'Scheduled Trip'})</div>
          <h2 style="margin:0;font-size:20px;font-weight:750;">${esc(activeTrip.title)}</h2>
          <p class="muted" style="margin:6px 0 12px;">
            Workouts and strict macro targets are paused while you're away (${activeTrip.startDate} → ${activeTrip.endDate}).<br/>
            Your split resumes automatically on <strong>${esc(formatDateNice(activeTrip.returnDate))} (${activeTrip.returnDate})</strong> right where you left off with <strong>${esc(nextW.shortName)}</strong>!
          </p>
          <ul class="bullet-list" style="margin-bottom:14px;">
            <li><strong>Zero-guilt eating:</strong> Aim for a protein anchor when available and enjoy your trip.</li>
            <li><strong>Foot care:</strong> Wear supportive shoes if walking/exploring a lot for your plantar fasciitis.</li>
            <li><strong>Optional movement:</strong> 5–10 min hotel stretching or walks are plenty.</li>
          </ul>
          <div class="row-gap">
            <button type="button" class="btn btn-secondary btn-sm" id="override-travel-btn" style="flex:1;">Log Workout / Food Today Anyway</button>
            <button type="button" class="btn btn-secondary btn-sm" data-goto-tab="plan">Calendar Settings</button>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Hydration Meter</h3>
            <span class="badge badge-mint num">${(waterMl / 1000).toFixed(2)} / ${(waterTarget / 1000).toFixed(1)} L</span>
          </div>
          <div class="bar-track" style="margin-top:0;"><div class="bar-fill bar-pro" style="width:${waterPct}%"></div></div>
          <div class="water-card-row">
            <button type="button" class="btn btn-secondary btn-sm" data-add-water="-250">−250ml</button>
            <div class="row-gap">
              <button type="button" class="btn btn-secondary btn-sm" data-add-water="250">+250ml</button>
              <button type="button" class="btn btn-primary btn-sm" data-add-water="500" style="width:auto;">+500ml</button>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Foot Check-In (Travel Walking)</h3>
            <span class="badge ${footScore >= 3 ? 'badge-rose' : 'badge-mint'}">${footScore ? `${footScore}/5` : 'Tap to log'}</span>
          </div>
          <div class="foot-scale">
            ${[1, 2, 3, 4, 5].map((n) => `
              <button type="button" class="foot-btn ${n >= 3 ? 'warn' : ''} ${footScore === n ? 'active' : ''}" data-foot-score="${n}">${n}</button>
            `).join('')}
          </div>
        </div>
      `;
      return;
    }

    el.innerHTML = `
      ${activeTrip && state.calendar?.travelOverrideDate === today ? `
        <div class="info-banner row-between">
          <span>Travel Mode paused for today (${esc(activeTrip.title)}).</span>
          <button type="button" class="pill-btn" id="resume-travel-btn">Re-enable</button>
        </div>
      ` : ''}

      ${upcomingTrip ? `
        <div class="card" style="padding:11px 14px;border-color:rgba(167,139,250,0.3);">
          <div class="row-between">
            <span class="small"><strong>Upcoming Trip:</strong> ${esc(upcomingTrip.title)} (${upcomingTrip.startDate} → ${upcomingTrip.endDate})</span>
            <span class="badge badge-violet">Auto-Pause</span>
          </div>
        </div>
      ` : ''}

      ${week >= 2 && state.settings.tonightLightMode ? `
        <div class="info-banner">
          <strong>Week ${week} Graduation Ready!</strong><br/>
          You finished Week 1's ramp-in. Ready to switch from 2 sets to full 3-set volume?
          <button type="button" class="btn btn-primary btn-sm" id="graduate-week2-btn" style="margin-top:8px;">Upgrade to Full 3 Sets ✓</button>
        </div>
      ` : ''}

      <div class="card card-hero">
        <div class="card-eyebrow">
          ${inProgress ? `In Progress • ${inProgress.doneSets}/${inProgress.totalSets} sets done` : (workedOutToday ? 'Session Logged Today ✓' : (week === 1 ? 'Start Tonight • Light Technique Phase' : 'Up Next In Your Split'))}
        </div>
        <div class="row-between" style="align-items:flex-start;margin-bottom:10px;">
          <div>
            <h2 style="margin:0;font-size:19px;font-weight:750;">${esc(nextW.title)}</h2>
            <p class="muted" style="margin:4px 0 0;">${esc(nextW.subtitle)} • ${esc(nextW.duration)}</p>
          </div>
          <span class="badge badge-mint">${state.settings.tonightLightMode ? '2-Set Ramp' : '3 Sets'}</span>
        </div>

        ${suggestedSlot ? `
          <div class="slot-banner" style="margin-bottom:10px;">
            <div>
              <div class="small" style="color:var(--cyan);font-weight:700;">BEST FREE SLOT (${esc(suggestedSlot.windowLabel)})</div>
              <div style="font-size:14px;font-weight:750;">${esc(suggestedSlot.label)}</div>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" id="export-ics-btn">📅 Add</button>
          </div>
        ` : `
          <div style="margin-bottom:10px;display:flex;justify-content:flex-end;">
            <button type="button" class="btn btn-secondary btn-sm" id="export-ics-btn">📅 Add to Apple Calendar</button>
          </div>
        `}

        <button type="button" class="btn btn-primary" data-start-workout="${nextW.id}">
          ${inProgress ? `Resume Workout (${inProgress.doneSets}/${inProgress.totalSets}) →` : (workedOutToday ? 'Open Next Workout →' : 'Start Workout Now →')}
        </button>

        ${todayEvents.length ? `
          <details style="margin-top:10px;background:rgba(0,0,0,0.22);">
            <summary><span>Today's Calendar Events (${todayEvents.length})</span><span>▾</span></summary>
            <div class="event-chip-list">
              ${todayEvents.map((ev) => `
                <div class="event-chip">
                  <span>${esc(ev.title)}</span>
                  <span class="small muted num">${esc(ev.startLabel)}–${esc(ev.endLabel)}</span>
                </div>
              `).join('')}
            </div>
          </details>
        ` : ''}

        <details data-acc-key="todayLineup" ${uiOpen.todayLineup ? 'open' : ''} style="margin-top:10px;background:rgba(0,0,0,0.22);">
          <summary><span>Preview Tonight's ${nextW.exercises.length} Exercises</span><span>▾</span></summary>
          <ul class="bullet-list">
            <li><strong>Warm-up:</strong> 8 min desk-worker mobility + easy bike</li>
            ${nextW.exercises.map((ex) => {
              const setCount = state.settings.tonightLightMode && ex.sets > 2 ? 2 : ex.sets;
              return `<li>${esc(ex.name)} — <span class="num">${setCount} × ${esc(ex.repRange)}</span></li>`;
            }).join('')}
            ${nextW.cardioFinisher ? `<li><strong>Finisher:</strong> ${esc(nextW.cardioFinisher.name)} (${nextW.cardioFinisher.durationMin} min)</li>` : ''}
          </ul>
        </details>
      </div>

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
            <div class="macro-target num">${calLeft} kcal left</div>
            <div class="bar-track"><div class="bar-fill bar-cal" style="width:${calPct}%"></div></div>
          </div>
          <div class="macro-box">
            <div class="row-between">
              <span class="small muted">Protein</span>
              <span class="badge badge-mint num">${proPct}%</span>
            </div>
            <div class="macro-val">${macros.protein}g <span class="small muted">/ ${state.settings.proteinTarget}g</span></div>
            <div class="macro-target num">${proLeft}g left</div>
            <div class="bar-track"><div class="bar-fill bar-pro" style="width:${proPct}%"></div></div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Hydration Meter</h3>
          <span class="badge badge-mint num">${(waterMl / 1000).toFixed(2)} / ${(waterTarget / 1000).toFixed(1)} L</span>
        </div>
        <div class="bar-track" style="margin-top:0;"><div class="bar-fill bar-pro" style="width:${waterPct}%"></div></div>
        <div class="water-card-row">
          <button type="button" class="btn btn-secondary btn-sm" data-add-water="-250">−250ml</button>
          <div class="row-gap">
            <button type="button" class="btn btn-secondary btn-sm" data-add-water="250">+250ml</button>
            <button type="button" class="btn btn-primary btn-sm" data-add-water="500" style="width:auto;">+500ml</button>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">This Week's Consistency</h3>
          <span class="badge badge-mint num">${getWeeklyWorkoutsCount()}/4 goal</span>
        </div>
        <div class="week-strip">
          ${weekDays.map((d) => {
            const lifted = liftDatesSet.has(d.iso);
            const isToday = d.iso === today;
            return `
              <div class="week-day ${lifted ? 'lifted' : ''} ${isToday ? 'today' : ''}">
                <span class="week-day-lbl">${d.label}</span>
                <span class="week-day-dot">${lifted ? '✓' : '·'}</span>
              </div>
            `;
          }).join('')}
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
        ${footScore >= 3 ? `<p class="small" style="margin:10px 0 0;color:var(--rose);">Foot-Safe Protection Mode is active in your Workout tab (auto-skips calf raises &amp; offers seated leg swaps).</p>` : ''}
      </div>

      <details data-acc-key="wrapToday" ${uiOpen.wrapToday ? 'open' : ''}>
        <summary>
          <span>Before &amp; After Your Workout</span>
          <span class="badge badge-violet">Evening Guide</span>
        </summary>
        <div style="display:flex;flex-direction:column;gap:10px;">
          <div>
            <div class="small" style="font-weight:700;color:var(--mint);margin-bottom:4px;">PRE-WORKOUT PREP</div>
            <ul class="bullet-list">${DATA.workoutWrapAround.pre.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>
          </div>
          <div>
            <div class="small" style="font-weight:700;color:var(--cyan);margin-bottom:4px;">POST-WORKOUT RECOVERY</div>
            <ul class="bullet-list">${DATA.workoutWrapAround.post.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>
          </div>
        </div>
      </details>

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
    const footScore = getTodayFootScore();
    const footProtection = footScore >= 3;

    const resolvedList = workout.exercises.map((baseEx) => resolveExercise(baseEx, draft));
    const totalSets = resolvedList.reduce((acc, ex) => {
      if (footProtection && ex.autoSkipWhenFootSore && !draft.footOverride[ex.baseId]) return acc;
      return acc + (draft.exercises[ex.id]?.length || 0);
    }, 0);
    const doneSets = resolvedList.reduce((acc, ex) => {
      if (footProtection && ex.autoSkipWhenFootSore && !draft.footOverride[ex.baseId]) return acc;
      return acc + (draft.exercises[ex.id] || []).filter((s) => s.done).length;
    }, 0);

    const isLowerOrCardio = workout.id.startsWith('lower') || workout.id === 'stamina-day';
    const cardioRem = getCardioRemainingSec(workout);
    const cardioRunningThis = cardioTimer.running && cardioTimer.workoutId === workout.id;
    const travelTrip = isTravelModeActiveToday() ? getActiveTripForDate(todayISO()) : null;

    el.innerHTML = `
      ${travelTrip ? `
        <div class="card travel-hero" style="padding:12px 14px;">
          <div class="small" style="color:var(--violet);font-weight:700;">✈️ TRAVEL MODE — ${esc(travelTrip.title)}</div>
          <p class="small muted" style="margin:4px 0 0;">Workouts are paused until ${esc(travelTrip.returnDate)}. Feel free to log a hotel session below if you want!</p>
        </div>
      ` : ''}

      <div class="day-pills">
        ${DATA.workouts.map((w) => `
          <button type="button" class="day-pill ${w.id === workout.id ? 'active' : ''}" data-select-workout="${w.id}">
            ${esc(w.shortName)}
          </button>
        `).join('')}
      </div>

      ${footProtection && isLowerOrCardio ? `
        <div class="alert-banner">
          <strong>Foot-Safe Protection Active (Foot ${footScore}/5):</strong> Calf raises are auto-skipped today, and seated machine swaps are highlighted below. Stick to stationary bike or rowing for zero heel impact.
        </div>
      ` : ''}

      <div class="card">
        <div class="row-between" style="align-items:flex-start;">
          <div>
            <h2 class="card-title" style="font-size:17px;">${esc(workout.title)}</h2>
            <p class="muted small" style="margin:3px 0 0;">${esc(workout.subtitle)}</p>
          </div>
          <div style="display:flex;flex-direction:column;align-items:flex-end;gap:5px;">
            <span class="badge badge-mint num">${doneSets}/${totalSets} sets</span>
            ${draft.startedAt ? `<span id="elapsed-clock" class="elapsed-pill">${formatMMSS((Date.now() - draft.startedAt) / 1000)} elapsed</span>` : ''}
          </div>
        </div>
        <div class="toggle-row" style="margin-top:12px;padding-top:12px;border-top:1px solid var(--border);">
          <div>
            <div style="font-size:13px;font-weight:650;">Week 1 Light Mode (2 Sets)</div>
            <div class="small muted">Turn off in Week 2 for full 3-set volume</div>
          </div>
          <button type="button" class="switch ${state.settings.tonightLightMode ? 'on' : ''}" id="toggle-light-mode" aria-label="Toggle Week 1 Light Mode"></button>
        </div>
      </div>

      <details data-acc-key="wrapWorkout" ${uiOpen.wrapWorkout ? 'open' : ''}>
        <summary>
          <span>Pre-Workout &amp; Post-Workout Checklist</span>
          <span class="badge badge-amber">Evening Prep</span>
        </summary>
        <div style="display:flex;flex-direction:column;gap:10px;">
          <div>
            <div class="small" style="font-weight:700;color:var(--mint);margin-bottom:4px;">BEFORE YOU LIFT</div>
            <ul class="bullet-list">${DATA.workoutWrapAround.pre.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>
          </div>
          <div>
            <div class="small" style="font-weight:700;color:var(--cyan);margin-bottom:4px;">RIGHT AFTER</div>
            <ul class="bullet-list">${DATA.workoutWrapAround.post.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>
          </div>
        </div>
      </details>

      <details data-acc-key="warmup" ${uiOpen.warmup ? 'open' : ''}>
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

      ${resolvedList.map((ex, exIdx) => {
        const sets = draft.exercises[ex.id] || [];
        const prev = getLastExerciseLog(ex.id);
        const nudge = getProgressionNudge(ex);
        const colMeta = getWeightColumnMeta(ex.weightMode);
        const isBW = ex.weightMode === 'bodyweight';
        const autoSkipped = footProtection && ex.autoSkipWhenFootSore && !draft.footOverride[ex.baseId];
        const demoUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(ex.demoQuery || ex.name + ' proper form')}`;
        const savedNote = state.exerciseNotes[ex.id] || '';
        const { min: minRep } = parseRepBounds(ex.repRange);

        if (autoSkipped) {
          return `
            <div class="exercise-card" style="opacity:0.78;border-color:rgba(251,113,133,0.3);">
              <div class="row-between">
                <div>
                  <h3 class="exercise-name">${exIdx + 1}. ${esc(ex.name)}</h3>
                  <div class="exercise-meta" style="color:var(--rose);">Auto-skipped today — Foot Check-In is ${footScore}/5</div>
                </div>
                <button type="button" class="btn btn-secondary btn-sm" data-foot-override="${ex.baseId}">Do Anyway</button>
              </div>
            </div>
          `;
        }

        return `
          <div class="exercise-card">
            <div class="exercise-top">
              <div>
                <h3 class="exercise-name">${exIdx + 1}. ${esc(ex.name)}</h3>
                <div class="exercise-meta">Target: ${sets.length} × ${esc(ex.repRange)}${ex.weightMode === 'cardio' ? ' min' : ''} • Rest ${formatMMSS(ex.restSec)}</div>
              </div>
              <div style="display:flex;flex-direction:column;align-items:flex-end;gap:4px;">
                ${ex.footSafe ? `<span class="badge badge-mint">Foot-Safe</span>` : ''}
                ${nudge ? `<span class="badge badge-amber">${esc(nudge)}</span>` : ''}
              </div>
            </div>

            <div class="ex-action-row">
              ${ex.startWeight ? `<span class="start-weight-pill">Start: ${esc(ex.startWeight)}</span>` : ''}
              <a href="${demoUrl}" target="_blank" rel="noopener noreferrer" class="demo-link">▶ Form Demo</a>
              <button type="button" class="swap-btn" data-open-coach="${esc(ex.id)}">🎥 AI Form Check</button>
              ${ex.swap ? `
                <button type="button" class="swap-btn ${ex.isSwapped ? 'swapped' : ''}" data-swap-ex="${ex.baseId}">
                  ⇄ ${ex.isSwapped ? 'Back to Primary' : 'Swap Machine'}
                </button>
              ` : ''}
              ${ex.hasHoldTimerSec ? `
                <button type="button" class="swap-btn" data-hold-timer="${ex.hasHoldTimerSec}">⏱ ${ex.hasHoldTimerSec}s Hold</button>
              ` : ''}
            </div>

            ${ex.science ? `<div class="science-note">🔬 ${esc(ex.science)}</div>` : ''}

            ${footProtection && ex.standingFootLoad && !ex.isSwapped && ex.swap ? `
              <div class="info-banner" style="margin-bottom:8px;padding:8px 10px;font-size:12px;">
                Foot feels tender today — <button type="button" data-swap-ex="${ex.baseId}" style="text-decoration:underline;font-weight:700;color:var(--amber);">tap to swap to ${esc(ex.swap.name)}</button>
              </div>
            ` : ''}

            <div class="cue-box">${esc(ex.cue)}</div>

            <input type="text" class="setup-note-input" data-setup-note="${esc(ex.id)}"
              placeholder="Machine / seat note (saved for next time, e.g., Seat #4, notch 2)" value="${esc(savedNote)}" />

            <div class="set-table">
              <div class="set-head">
                <span>Set</span>
                <span>Prev</span>
                <span>${esc(colMeta.col)}</span>
                <span>${esc(colMeta.repCol)}</span>
                <span>Done</span>
              </div>
              ${sets.map((s, sIdx) => {
                const p = prev && prev[sIdx]
                  ? (isBW ? `BW×${prev[sIdx].reps || '-'}` : `${prev[sIdx].weight || '-'}×${prev[sIdx].reps || '-'}`)
                  : '—';
                return `
                  <div class="set-row ${s.done ? 'completed' : ''}">
                    <div class="set-num">${sIdx + 1}</div>
                    <div class="set-prev">${esc(p)}</div>
                    ${isBW ? `<div class="bw-chip">BW</div>` : `
                      <input type="number" inputmode="decimal" step="0.5" placeholder="0" class="set-input"
                        data-ex-id="${ex.id}" data-set-idx="${sIdx}" data-field="weight" value="${esc(s.weight)}" />
                    `}
                    <input type="number" inputmode="numeric" placeholder="${minRep}" class="set-input"
                      data-ex-id="${ex.id}" data-set-idx="${sIdx}" data-field="reps" value="${esc(s.reps)}" />
                    <button type="button" class="set-done-btn"
                      data-toggle-set="${ex.id}" data-set-idx="${sIdx}" data-rest="${ex.restSec}" data-default-rep="${minRep}">
                      ${s.done ? '✓' : '○'}
                    </button>
                  </div>
                `;
              }).join('')}
            </div>

            <div class="row-between" style="margin-top:10px;">
              <div class="row-gap">
                <button type="button" class="btn btn-secondary btn-sm" data-add-set="${ex.id}">+ Set</button>
                ${sets.length > 1 ? `<button type="button" class="btn btn-secondary btn-sm" data-remove-set="${ex.id}">− Set</button>` : ''}
              </div>
              <button type="button" class="btn btn-secondary btn-sm" data-manual-rest="${ex.restSec}">⏱ Rest ${formatMMSS(ex.restSec)}</button>
            </div>
          </div>
        `;
      }).join('')}

      ${workout.cardioFinisher ? `
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">${footProtection ? 'Cardio Finisher (Foot-Safe Auto-Swap)' : 'Fat-Burn Cardio Finisher'}</h3>
            <span class="badge badge-mint">${workout.cardioFinisher.durationMin} min</span>
          </div>
          <p class="muted" style="margin:0 0 10px;">
            <strong>${esc(footProtection && workout.cardioFinisher.footSafeAlt ? workout.cardioFinisher.footSafeAlt : workout.cardioFinisher.name)}:</strong>
            ${esc(workout.cardioFinisher.cue)}
          </p>
          <div class="cardio-timer-box">
            <div>
              <div class="small muted">Zone 2 Timer</div>
              <div id="cardio-timer-display" class="cardio-timer-val">${formatMMSS(cardioRem)}</div>
            </div>
            <div class="row-gap">
              <button type="button" class="btn btn-secondary btn-sm" id="cardio-timer-toggle">${cardioRunningThis ? 'Pause' : 'Start'}</button>
              <button type="button" class="btn btn-secondary btn-sm" id="cardio-timer-reset">Reset</button>
            </div>
          </div>
          <button type="button" class="habit-item ${draft.cardioDone ? 'done' : ''}" id="toggle-cardio-done">
            <div class="habit-check">${draft.cardioDone ? '✓' : ''}</div>
            <div class="habit-text">
              <div class="habit-title">Mark ${workout.cardioFinisher.durationMin} min Zone 2 Cardio Complete</div>
            </div>
          </button>
        </div>
      ` : ''}

      <div style="display:flex;flex-direction:column;gap:8px;">
        <button type="button" class="btn btn-primary" id="finish-workout-btn">Finish &amp; Save Workout ✓</button>
        <button type="button" class="btn btn-secondary btn-sm" id="discard-draft-btn">
          ${confirmDiscardArmed ? 'Tap Again to Clear Current Draft' : 'Clear / Reset Today’s Draft'}
        </button>
      </div>
    `;
  }

  // ---------- Render: NUTRITION ----------
  function renderNutrition() {
    const el = document.getElementById('view-nutrition');
    const date = state.selectedNutritionDate || todayISO();
    const meals = state.mealsByDate[date] || [];
    const totals = getDayMacros(date);
    const mult = state.portionMult || 1;
    const calPct = Math.min(100, Math.round((totals.calories / state.settings.caloriesTarget) * 100));
    const proPct = Math.min(100, Math.round((totals.protein / state.settings.proteinTarget) * 100));
    const carbPct = Math.min(100, Math.round((totals.carbs / state.settings.carbsTarget) * 100));
    const fatPct = Math.min(100, Math.round((totals.fats / state.settings.fatsTarget) * 100));

    const calLeft = Math.max(0, state.settings.caloriesTarget - totals.calories);
    const proLeft = Math.max(0, state.settings.proteinTarget - totals.protein);
    const prevDate = shiftISO(date, -1);
    const hasYesterday = (state.mealsByDate[prevDate] || []).length > 0;

    const filteredStaples = state.staples.filter((s) => {
      if (state.stapleFilter === 'veg') return !s.tag || s.tag === 'Veg';
      if (state.stapleFilter === 'nonveg') return s.tag === 'Egg' || s.tag === 'Chicken';
      return true;
    });

    const gapPicks = proLeft >= 15
      ? filteredStaples
          .filter((s) => s.protein >= 15 && s.calories <= Math.max(260, calLeft + 80))
          .sort((a, b) => (b.protein / Math.max(1, b.calories)) - (a.protein / Math.max(1, a.calories)))
          .slice(0, 3)
      : [];

    const activeTripOnDate = getActiveTripForDate(date);

    el.innerHTML = `
      ${activeTripOnDate && state.calendar?.travelOverrideDate !== date ? `
        <div class="card travel-hero" style="padding:12px 14px;">
          <div class="small" style="color:var(--violet);font-weight:700;">✈️ TRAVEL MODE — ${esc(activeTripOnDate.title)}</div>
          <p class="small muted" style="margin:4px 0 0;">Strict macro targets are paused while traveling. Log casually below if you want, or just aim for protein at meals.</p>
        </div>
      ` : ''}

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
            <div class="macro-target num">${calLeft} kcal left</div>
            <div class="bar-track"><div class="bar-fill bar-cal" style="width:${calPct}%"></div></div>
          </div>
          <div class="macro-box">
            <div class="small muted">Protein (Priority #1)</div>
            <div class="macro-val">${totals.protein}g <span class="small muted">/ ${state.settings.proteinTarget}g</span></div>
            <div class="macro-target num">${proLeft}g left</div>
            <div class="bar-track"><div class="bar-fill bar-pro" style="width:${proPct}%"></div></div>
          </div>
        </div>
        <div class="micro-macro-row">
          <span>Carbs: <strong>${totals.carbs}g</strong> / ${state.settings.carbsTarget}g</span>
          <span>Fats: <strong>${totals.fats}g</strong> / ${state.settings.fatsTarget}g</span>
        </div>
      </div>

      <!-- Unified Log Food Card (AI Estimate + Photo/Label Scan + Editable/Manual Custom Entry) -->
      <div class="card ai-scanner-card">
        <div class="card-header">
          <h3 class="card-title">Log Any Meal or Takeout</h3>
          <span class="badge badge-mint num">AI ${getTodayAiUsage().food || 0}/${AI_DAILY_LIMITS.food} today</span>
        </div>
        <form id="ai-food-form" style="display:flex;flex-direction:column;gap:8px;">
          <input id="ai-food-input" class="text-input" type="text"
            placeholder="e.g., 1 cup paneer bhurji + 2 rotis, or takeout..." value="${esc(aiFoodState.inputText)}" />
          <div class="row-gap">
            <button type="submit" class="btn btn-primary" style="flex:1;" ${aiFoodState.loading ? 'disabled' : ''}>
              ${aiFoodState.loading ? 'Estimating…' : '✨ AI Estimate'}
            </button>
            <label class="camera-label-btn">
              📷 Photo / Label
              <input type="file" id="ai-food-photo-input" accept="image/*" style="display:none;" />
            </label>
          </div>
        </form>
        <div class="row-between" style="margin-top:8px;">
          <button type="button" class="link-toggle" id="toggle-manual-entry-btn">
            ${aiFoodState.manualOpen ? 'Hide macro fields ▴' : 'Enter or edit macros manually ▾'}
          </button>
          ${aiFoodState.result ? `<span class="badge badge-violet">${esc(aiFoodState.sourceLabel || 'Estimated')}</span>` : ''}
        </div>
        ${aiFoodState.photoPreviewUrl ? `<img src="${aiFoodState.photoPreviewUrl}" alt="Scanned food" class="photo-thumb" />` : ''}
        ${aiFoodState.error ? `<div class="alert-banner" style="margin-top:8px;padding:8px 10px;font-size:12.5px;">${esc(aiFoodState.error)}</div>` : ''}
        ${aiFoodState.result?.servingNote ? `<p class="small muted" style="margin:8px 0 0;">${esc(aiFoodState.result.servingNote)}</p>` : ''}

        ${aiFoodState.manualOpen ? `
          <form id="custom-meal-form" class="form-grid" style="margin-top:10px;padding-top:10px;border-top:1px solid var(--border);">
            <div class="form-field full">
              <label for="meal-name">Meal Name</label>
              <input id="meal-name" class="text-input" type="text" placeholder="e.g., Paneer Bhurji + 2 Rotis" value="${esc(aiFoodState.result?.name || '')}" required />
            </div>
            <div class="form-field">
              <label for="meal-cal">Calories (kcal)</label>
              <input id="meal-cal" class="text-input" type="number" inputmode="numeric" placeholder="480" value="${aiFoodState.result ? aiFoodState.result.calories : ''}" required />
            </div>
            <div class="form-field">
              <label for="meal-pro">Protein (g)</label>
              <input id="meal-pro" class="text-input" type="number" inputmode="numeric" placeholder="24" value="${aiFoodState.result ? aiFoodState.result.protein : ''}" required />
            </div>
            <div class="form-field">
              <label for="meal-carb">Carbs (g)</label>
              <input id="meal-carb" class="text-input" type="number" inputmode="numeric" placeholder="42" value="${aiFoodState.result ? aiFoodState.result.carbs : ''}" />
            </div>
            <div class="form-field">
              <label for="meal-fat">Fats (g)</label>
              <input id="meal-fat" class="text-input" type="number" inputmode="numeric" placeholder="25" value="${aiFoodState.result ? aiFoodState.result.fats : ''}" />
            </div>
            <div class="form-field full row-gap" style="margin-top:4px;">
              <button type="submit" class="btn btn-primary" style="flex:1;">+ Log to ${esc(formatDateNice(date))}</button>
              <button type="button" class="btn btn-secondary" id="save-as-staple-btn">★ Save Staple</button>
            </div>
          </form>
        ` : ''}
      </div>

      <!-- Clean Segmented Sub-Tabs (Zero Scroll Clutter) -->
      <div class="seg-tabs" role="tablist">
        <button type="button" class="seg-btn ${nutritionSubTab === 'log' ? 'active' : ''}" data-nutri-tab="log">Logged (${meals.length})</button>
        <button type="button" class="seg-btn ${nutritionSubTab === 'staples' ? 'active' : ''}" data-nutri-tab="staples">Quick Staples</button>
        <button type="button" class="seg-btn ${nutritionSubTab === 'plans' ? 'active' : ''}" data-nutri-tab="plans">Meal Plans</button>
      </div>

      ${nutritionSubTab === 'log' ? `
        ${gapPicks.length ? `
          <div class="card" style="padding:12px 14px;">
            <div class="card-eyebrow" style="margin-bottom:6px;">Close Your Protein Gap (${proLeft}g P left)</div>
            <div class="row-gap" style="flex-wrap:wrap;">
              ${gapPicks.map((s) => `
                <button type="button" class="pill-btn" data-quick-staple="${esc(s.id)}" data-force-mult="1">
                  + ${esc(s.name.split('(')[0].trim())} (${s.protein}g P)
                </button>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">${esc(formatDateNice(date))}'s Food (${meals.length})</h3>
            ${hasYesterday ? `<button type="button" class="btn btn-secondary btn-sm" id="copy-yesterday-btn">Copy Yesterday</button>` : ''}
          </div>
          ${meals.length === 0 ? `<p class="muted" style="margin:0;">Nothing logged for ${esc(formatDateNice(date))} yet. Type any meal above, snap a photo, or switch to <strong>Quick Staples</strong>.</p>` : `
            <div class="log-list">
              ${meals.map((m) => `
                <div class="log-row">
                  <div style="flex:1;">
                    <div class="log-name">${esc(m.name)}</div>
                    <div class="log-sub">${m.protein}g P • ${m.calories} kcal${m.carbs || m.fats ? ` • ${m.carbs}g C / ${m.fats}g F` : ''}</div>
                  </div>
                  <div class="row-gap">
                    <button type="button" class="icon-btn" data-dup-meal="${esc(m.id)}" title="Add another serving" aria-label="Add another serving">+</button>
                    <button type="button" class="icon-btn" data-delete-meal="${esc(m.id)}" aria-label="Remove meal">✕</button>
                  </div>
                </div>
              `).join('')}
            </div>
          `}
        </div>
      ` : ''}

      ${nutritionSubTab === 'staples' ? `
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">1-Tap Indian Staples</h3>
            ${hasYesterday ? `<button type="button" class="btn btn-secondary btn-sm" id="copy-yesterday-btn">Copy Yesterday</button>` : `<span class="small muted">Tap to log</span>`}
          </div>
          <input id="staple-search-input" class="search-input" type="search" placeholder="Search staples (e.g., paneer, dal, oil, egg...)" value="${esc(stapleSearchQuery)}" />
          <div class="day-pills" style="margin-bottom:8px;">
            <button type="button" class="day-pill ${(state.stapleFilter || 'all') === 'all' ? 'active' : ''}" data-staple-filter="all">All</button>
            <button type="button" class="day-pill ${state.stapleFilter === 'veg' ? 'active' : ''}" data-staple-filter="veg">Pure Veg</button>
            <button type="button" class="day-pill ${state.stapleFilter === 'nonveg' ? 'active' : ''}" data-staple-filter="nonveg">Eggs &amp; Chicken</button>
          </div>
          <div class="portion-bar">
            ${[0.5, 1, 1.5, 2].map((m) => `
              <button type="button" class="portion-btn ${mult === m ? 'active' : ''}" data-portion-mult="${m}">${m}×</button>
            `).join('')}
          </div>
          <div class="staple-grid" id="staple-grid">
            ${filteredStaples.map((s) => {
              const pCal = Math.round(s.calories * mult);
              const pPro = Math.round(s.protein * mult);
              const isCustom = String(s.id).startsWith('custom_');
              const matchesSearch = !stapleSearchQuery || s.name.toLowerCase().includes(stapleSearchQuery.toLowerCase());
              return `
                <div class="staple-card-wrap ${matchesSearch ? '' : 'hidden'}" data-search-name="${esc(s.name.toLowerCase())}">
                  <button type="button" class="staple-btn" style="width:100%;" data-quick-staple="${esc(s.id)}">
                    <span class="staple-name" style="${isCustom ? 'padding-right:22px;' : ''}">${esc(s.name)}</span>
                    <span class="staple-meta">${pPro}g P • ${pCal} kcal${mult !== 1 ? ` (${mult}×)` : ''}${s.tag && s.tag !== 'Veg' ? ` • ${esc(s.tag)}` : ''}</span>
                  </button>
                  ${isCustom ? `<button type="button" class="staple-del" data-delete-staple="${esc(s.id)}" aria-label="Delete custom staple">✕</button>` : ''}
                </div>
              `;
            }).join('')}
          </div>
        </div>
      ` : ''}

      ${nutritionSubTab === 'plans' ? `
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Full-Day Indian Meal Plans</h3>
            <span class="small muted">Tap + Log on any meal</span>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${(DATA.indianMealTemplates || []).map((tpl, idx) => `
              <details data-acc-key="mealTpl_${idx}" ${uiOpen[`mealTpl_${idx}`] ? 'open' : ''}>
                <summary>
                  <span>${esc(tpl.title)}</span>
                  <span class="badge ${idx === 0 ? 'badge-mint' : 'badge-amber'}">${esc(tpl.badge)}</span>
                </summary>
                <p class="small muted" style="margin:0 0 6px;">${esc(tpl.summary)}</p>
                <div>
                  ${tpl.meals.map((m, mIdx) => `
                    <div class="meal-tpl-row">
                      <div style="flex:1;">
                        <div class="small" style="font-weight:700;color:var(--text);">${esc(m.slot)}</div>
                        <div class="small muted">${esc(m.item)}</div>
                        <div class="small num" style="color:var(--mint);margin-top:2px;">${m.pro}g P • ${m.cal} kcal</div>
                      </div>
                      <button type="button" class="btn btn-secondary btn-sm" data-log-template="${idx}:${mIdx}">+ Log</button>
                    </div>
                  `).join('')}
                </div>
              </details>
            `).join('')}
          </div>
        </div>
      ` : ''}
    `;
  }

  // ---------- SVG Line Chart Builder ----------
  function renderSparkChart(points, unit, color, gradId) {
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
    const gid = gradId || `grad-${unit}`;

    return `
      <svg viewBox="0 0 ${w} ${h}" class="chart-wrap" aria-label="Trend chart">
        <defs>
          <linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${color}" stop-opacity="0.32" />
            <stop offset="100%" stop-color="${color}" stop-opacity="0.0" />
          </linearGradient>
        </defs>
        ${sorted.length > 1 ? `<path d="${areaPath}" fill="url(#${gid})" />` : ''}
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

    let coachMsg = 'Log morning weight 3–4×/week and waist every 2 weeks. Ignore single-day water fluctuations!';
    if (waistDelta !== null && Number(waistDelta) < 0) {
      coachMsg = `Waist is down ${Math.abs(Number(waistDelta))} in while lifting! Your body recomposition is working — stay right at ${state.settings.caloriesTarget} kcal.`;
    } else if (state.weights.length >= 6 && avgW && avgW > 147.8) {
      coachMsg = 'Weekly average weight is creeping up slightly. If waist hasn’t dropped after 3 weeks, trim 150 kcal/day or add 10 min Zone 2 cycling.';
    } else if (state.weights.length >= 6 && avgW && avgW < 143.0) {
      coachMsg = 'Scale is dropping fairly fast. If energy feels low in evening lifts, add +150 kcal/day (mostly carbs pre-workout).';
    }

    // 7-day protein & calorie adherence
    const weekDays = getCurrentWeekDates();
    const loggedMacroDays = weekDays.map((d) => ({ ...d, m: getDayMacros(d.iso) }));
    const activeMacroDays = loggedMacroDays.filter((d) => d.m.calories > 0);
    const avgPro = activeMacroDays.length
      ? Math.round(activeMacroDays.reduce((a, d) => a + d.m.protein, 0) / activeMacroDays.length)
      : 0;
    const avgCal = activeMacroDays.length
      ? Math.round(activeMacroDays.reduce((a, d) => a + d.m.calories, 0) / activeMacroDays.length)
      : 0;

    const liftsMap = getLoggedLiftsMap();
    const liftEntries = Array.from(liftsMap.values());
    if (liftEntries.length && (!state.selectedProgressLift || !liftsMap.has(state.selectedProgressLift))) {
      state.selectedProgressLift = liftEntries[0].id;
    }
    const activeLift = liftsMap.get(state.selectedProgressLift);

    el.innerHTML = `
      ${lastSavedRecap ? `
        <div class="recap-banner">
          <div class="row-between">
            <span class="card-eyebrow" style="margin:0;">Session Complete!</span>
            <button type="button" class="pill-btn" id="dismiss-recap-btn">Done</button>
          </div>
          <h3 style="margin:6px 0 4px;font-size:17px;">${esc(lastSavedRecap.title)}</h3>
          <p class="small" style="margin:0;color:#d1fae5;">
            ${lastSavedRecap.setsDone} sets completed${lastSavedRecap.durationMin ? ` • ${lastSavedRecap.durationMin} min` : ''}${lastSavedRecap.volume ? ` • ${lastSavedRecap.volume.toLocaleString()} lb total volume` : ''}.
            Next up: <strong>${esc(getNextRecommendedWorkout().shortName)}</strong>!
          </p>
        </div>
      ` : ''}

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
          <h3 class="card-title">Weekly Protein Adherence</h3>
          <span class="small muted num">${activeMacroDays.length ? `Avg ${avgPro}g P • ${avgCal} kcal` : 'Start logging'}</span>
        </div>
        <div class="adherence-strip">
          ${loggedMacroDays.map((d) => {
            const pct = d.m.protein / Math.max(1, state.settings.proteinTarget);
            const cls = pct >= 0.9 ? 'hit' : (pct >= 0.65 ? 'partial' : '');
            return `
              <div class="adherence-day ${cls}">
                <div class="week-day-lbl">${d.label}</div>
                <div class="small num" style="font-weight:750;margin-top:3px;">${d.m.protein ? `${d.m.protein}g` : '—'}</div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Strength Progression (Per Lift)</h3>
          <span class="small muted">Best set weight</span>
        </div>
        ${liftEntries.length === 0 ? `<p class="muted small" style="margin:0;">Save your first weighted workout tonight to unlock per-lift strength charts.</p>` : `
          <select id="progress-lift-select" aria-label="Select lift to chart">
            ${liftEntries.map((l) => `<option value="${esc(l.id)}" ${l.id === state.selectedProgressLift ? 'selected' : ''}>${esc(l.name)} (${l.points.length}×)</option>`).join('')}
          </select>
          ${renderSparkChart(activeLift ? activeLift.points : [], activeLift ? activeLift.unit : 'lbs', '#a78bfa', 'grad-lift')}
        `}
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
        ${renderSparkChart(state.weights, 'lbs', '#10b981', 'grad-weight')}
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
        ${renderSparkChart(state.waists, 'in', '#22d3ee', 'grad-waist')}
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Workout History (Tap to Expand)</h3>
          <span class="small muted">${state.workoutHistory.length} saved</span>
        </div>
        ${state.workoutHistory.length === 0 ? `<p class="muted" style="margin:0;">Complete your first workout tonight to start tracking strength progression!</p>` : `
          <div class="log-list">
            ${state.workoutHistory.slice(0, 15).map((s) => {
              const setsDone = (s.exercises || []).reduce((acc, ex) => acc + ex.sets.filter((x) => x.done).length, 0);
              const vol = calcSessionVolume(s);
              return `
                <details class="history-card">
                  <summary style="align-items:center;">
                    <div style="flex:1;padding-right:8px;">
                      <div class="log-name">${esc(s.title)}</div>
                      <div class="log-sub">${esc(formatDateNice(s.date))} (${s.date}) • ${setsDone} sets${s.durationMin ? ` • ${s.durationMin}m` : ''}${vol ? ` • ${vol.toLocaleString()} lb` : ''}${s.cardioDone ? ' • +Z2' : ''}</div>
                    </div>
                    <span class="small muted">▾</span>
                  </summary>
                  <div class="history-detail">
                    ${(s.exercises || []).map((ex) => {
                      const done = (ex.sets || []).filter((x) => x.done);
                      if (!done.length) return '';
                      const summary = done.map((x) => ex.weightMode === 'bodyweight' ? `BW×${x.reps}` : `${x.weight || 0}×${x.reps}`).join(', ');
                      return `<div><strong>${esc(ex.name)}:</strong> <span class="num">${esc(summary)}</span></div>`;
                    }).join('')}
                    <div style="margin-top:6px;">
                      <button type="button" class="btn btn-danger btn-sm" data-delete-session="${esc(s.id)}">Delete Session</button>
                    </div>
                  </div>
                </details>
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
    const cal = state.calendar || {};
    const manualTrips = cal.manualTrips || [];
    const syncedTrips = cal.syncedData
      ? [cal.syncedData.activeTrip, ...(cal.syncedData.upcomingTrips || [])].filter(Boolean)
      : [];

    el.innerHTML = `
      <div class="card ai-scanner-card">
        <div class="card-header">
          <h3 class="card-title">✨ Gemini AI Setup (Food &amp; Live Form)</h3>
          <span class="badge ${state.ai?.geminiApiKey ? 'badge-mint' : 'badge-amber'}">${state.ai?.geminiApiKey ? 'Key Saved' : 'Vercel / Key'}</span>
        </div>
        <p class="muted small" style="margin:0 0 10px;">
          Powers <strong>Photo/Nutrition-Label Scanning</strong>, <strong>Natural-Language Macros</strong>, and <strong>Live Form Coach</strong>. Strict caps active: max <strong>${AI_DAILY_LIMITS.food} food</strong> + <strong>${AI_DAILY_LIMITS.form} form</strong> AI calls/day, max 5/min, no thinking tokens, and auto-stop after ${AI_DAILY_LIMITS.maxAutoLoopChecks} hands-free checks.
        </p>
        <form id="gemini-key-form" class="row-gap">
          <input id="gemini-key-input" class="text-input" type="password" placeholder="AQ... or AIzaSy... (optional if set on Vercel)" value="${esc(state.ai?.geminiApiKey || '')}" style="flex:1;" />
          <button type="submit" class="btn btn-primary" style="width:auto;">Save</button>
        </form>
      </div>

      <div class="card card-hero">
        <div class="card-header">
          <h3 class="card-title">Apple Calendar &amp; Travel Sync</h3>
          <span class="badge badge-violet">${cal.tripsUrl || cal.scheduleUrl ? 'Connected' : 'Optional'}</span>
        </div>
        <p class="muted small" style="margin:0 0 10px;">
          Automatically pauses workouts &amp; strict macros during trips and finds your best free evening gym slot around meetings.
        </p>
        <details style="margin-bottom:10px;">
          <summary><span>How to get your iCloud Calendar link (30 sec)</span><span>▾</span></summary>
          <ol class="bullet-list" style="padding-left:18px;">
            <li>Open Apple <strong>Calendar</strong> on iPhone → tap <strong>Calendars</strong> (bottom).</li>
            <li>Create a calendar named <strong>Trips</strong> (or tap <strong>ⓘ</strong> next to an existing calendar).</li>
            <li>Toggle <strong>Public Calendar</strong> ON → tap <strong>Share Link → Copy</strong> and paste below.</li>
          </ol>
        </details>
        <form id="calendar-sync-form" class="form-grid">
          <div class="form-field full">
            <label for="cal-trips-url">Trips Calendar Link (iCloud / Google webcal or https)</label>
            <input id="cal-trips-url" class="text-input" type="url" placeholder="webcal://p123-caldav.icloud.com/published/2/..." value="${esc(cal.tripsUrl || '')}" />
          </div>
          <div class="form-field full">
            <label for="cal-sched-url">Main Schedule Link (optional — finds free 75m gym slot)</label>
            <input id="cal-sched-url" class="text-input" type="url" placeholder="webcal://... (optional)" value="${esc(cal.scheduleUrl || '')}" />
          </div>
          <div class="form-field full row-gap">
            <button type="submit" class="btn btn-primary" style="flex:1;">Save &amp; Sync Calendar</button>
            ${(cal.tripsUrl || cal.scheduleUrl) ? `<button type="button" class="btn btn-secondary" id="manual-sync-cal-btn">Sync Now</button>` : ''}
          </div>
        </form>
        ${cal.lastError ? `<p class="small" style="color:var(--rose);margin:8px 0 0;">Last sync note: ${esc(cal.lastError)}</p>` : ''}
        ${cal.syncedData ? `<p class="small muted" style="margin:8px 0 0;">Last synced: ${new Date(cal.lastSyncMs).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })} • ${syncedTrips.length} synced trip(s)</p>` : ''}
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Manual Trip / Pause Dates (Offline)</h3>
          <span class="small muted">${manualTrips.length} saved</span>
        </div>
        <form id="manual-trip-form" class="form-grid">
          <div class="form-field full">
            <label for="trip-title">Trip Name</label>
            <input id="trip-title" class="text-input" type="text" placeholder="e.g., Holiday Trip" required />
          </div>
          <div class="form-field">
            <label for="trip-start">Start Date</label>
            <input id="trip-start" class="text-input" type="date" value="${todayISO()}" required />
          </div>
          <div class="form-field">
            <label for="trip-end">Last Day Away</label>
            <input id="trip-end" class="text-input" type="date" value="${shiftISO(todayISO(), 4)}" required />
          </div>
          <div class="form-field full">
            <button type="submit" class="btn btn-secondary" style="width:100%;">+ Add Trip Pause</button>
          </div>
        </form>
        ${manualTrips.length ? `
          <div class="log-list" style="margin-top:10px;">
            ${manualTrips.map((t) => `
              <div class="log-row">
                <div>
                  <div class="log-name">✈️ ${esc(t.title)}</div>
                  <div class="log-sub">${t.startDate} → ${t.endDate} (resumes ${shiftISO(t.endDate, 1)})</div>
                </div>
                <button type="button" class="icon-btn" data-delete-trip="${esc(t.id)}" aria-label="Remove trip">✕</button>
              </div>
            `).join('')}
          </div>
        ` : ''}
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Your Daily Targets</h3>
          <span class="badge badge-mint">v${esc(DATA.appVersion)}</span>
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
        <summary><span>First-Timer Gym Survival Guide</span><span>▾</span></summary>
        <div style="display:flex;flex-direction:column;gap:10px;">
          ${(DATA.beginnerFaq || []).map((item) => `
            <div>
              <div class="small" style="font-weight:700;color:var(--mint);">${esc(item.q)}</div>
              <div class="small muted" style="margin-top:2px;line-height:1.45;">${esc(item.a)}</div>
            </div>
          `).join('')}
        </div>
      </details>

      <details>
        <summary><span>How to Progress (Double Progression)</span><span>▾</span></summary>
        <ul class="bullet-list">
          <li><strong>Weeks 1–2:</strong> Leave 3–4 reps in the tank on every set. Learn form and build the evening habit.</li>
          <li><strong>Week 3+:</strong> Once you hit the top of the rep range on all sets cleanly, RecompOS shows a <strong>🔥 +5 lbs ready</strong> badge (or <strong>−5 lb assist</strong> on Assisted Pull-Up!).</li>
        </ul>
      </details>

      <details>
        <summary><span>Plantar Fasciitis Rulebook</span><span>▾</span></summary>
        <ul class="bullet-list">
          <li>Log your daily 1–5 Foot Check-In on Today. At <strong>3+/5</strong>, RecompOS auto-skips calf raises and highlights seated leg swaps.</li>
          <li>Stick to <strong>stationary bike, rower, or elliptical</strong> for cardio; wear supportive cushioned sneakers for every session.</li>
        </ul>
      </details>

      <details>
        <summary><span>Indian Ordering-Out &amp; Evening Rules</span><span>▾</span></summary>
        <ul class="bullet-list">
          <li>Don't forget cooking oil/ghee! Tap <strong>Cooking Oil / Ghee (1 tbsp)</strong> in Macros if meals were cooked with generous oil.</li>
          <li>Ordering out: pick tandoori/tikka grills, dal tadka over dal makhani, and phulkas/tandoori roti over butter naan.</li>
          <li>No caffeine after 2–3 PM so evening lifts don’t cut into your 7.5-hour sleep goal.</li>
        </ul>
      </details>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Backup &amp; Restore Data</h3>
          <span class="small muted">${state.lastBackupDate ? `Last: ${state.lastBackupDate}` : 'No backup yet'}</span>
        </div>
        <p class="muted small" style="margin:0 0 12px;">All logs stay private on your iPhone. Export a quick JSON backup every couple of weeks so you never lose progress if Safari data is cleared.</p>
        <div class="row-gap" style="flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary" id="export-btn" style="flex:1;">Export Backup</button>
          <label class="btn btn-secondary" style="flex:1;cursor:pointer;">
            Import Backup
            <input type="file" id="import-file" accept="application/json" style="display:none;" />
          </label>
        </div>
        <button type="button" class="btn btn-danger" id="reset-btn" style="width:100%;margin-top:10px;">
          ${confirmResetArmed ? 'Tap Again to Permanently Reset All Data' : 'Reset All Data'}
        </button>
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

  // ---------- Persist <details> Open State Across Re-Renders ----------
  document.addEventListener(
    'toggle',
    (e) => {
      const det = e.target;
      if (det && det.tagName === 'DETAILS' && det.dataset.accKey) {
        uiOpen[det.dataset.accKey] = det.open;
      }
    },
    true
  );

  // ---------- Wake-Up & Day Rollover Sync ----------
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      const nowToday = todayISO();
      if (nowToday !== lastKnownToday) {
        lastKnownToday = nowToday;
        state.selectedNutritionDate = nowToday;
        saveState();
        renderCurrentView();
      }
      updateRestTimerUI();
      updateCardioTimerUI();
      syncAppleCalendar(false);
    }
  });

  // ---------- Event Delegation ----------
  document.addEventListener('click', (e) => {
    const target = e.target.closest('button, [data-tab]');
    if (!target) return;

    if (target.id !== 'reset-btn' && confirmResetArmed) confirmResetArmed = false;
    if (target.id !== 'discard-draft-btn' && confirmDiscardArmed) confirmDiscardArmed = false;

    if (target.classList.contains('tab-btn') && target.dataset.tab) {
      switchTab(target.dataset.tab);
      return;
    }

    if (target.dataset.gotoTab) {
      switchTab(target.dataset.gotoTab);
      return;
    }

    if (target.dataset.timerAdjust) {
      adjustRestTimer(Number(target.dataset.timerAdjust));
      return;
    }
    if (target.id === 'rest-timer-skip') {
      stopRestTimer();
      return;
    }

    // Today actions
    if (target.id === 'override-travel-btn') {
      state.calendar.travelOverrideDate = todayISO();
      saveState();
      renderCurrentView();
      showToast('Travel Mode paused for today');
      return;
    }

    if (target.id === 'resume-travel-btn') {
      state.calendar.travelOverrideDate = null;
      saveState();
      renderCurrentView();
      showToast('Travel Mode re-enabled');
      return;
    }

    if (target.id === 'export-ics-btn') {
      const inProg = getInProgressWorkoutInfo();
      exportWorkoutToAppleCalendar(inProg ? inProg.workout : getNextRecommendedWorkout());
      return;
    }

    if (target.id === 'manual-sync-cal-btn') {
      syncAppleCalendar(true);
      return;
    }

    if (target.dataset.deleteTrip) {
      state.calendar.manualTrips = (state.calendar.manualTrips || []).filter((t) => t.id !== target.dataset.deleteTrip);
      saveState();
      renderPlan();
      showToast('Trip removed');
      return;
    }

    if (target.id === 'graduate-week2-btn') {
      state.settings.tonightLightMode = false;
      saveState();
      renderToday();
      showToast('Upgraded to full 3-set working volume!');
      return;
    }

    if (target.dataset.addWater) {
      const today = todayISO();
      const cur = state.waterByDate[today] || 0;
      const next = Math.max(0, Math.min(6000, cur + Number(target.dataset.addWater)));
      state.waterByDate[today] = next;
      saveState();
      renderToday();
      return;
    }

    if (target.dataset.startWorkout) {
      state.selectedWorkoutId = target.dataset.startWorkout;
      const workout = DATA.workouts.find((w) => w.id === state.selectedWorkoutId);
      if (workout) {
        const draft = getDraftForWorkout(workout);
        if (!draft.startedAt) draft.startedAt = Date.now();
      }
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
      showToast(Number(target.dataset.footScore) >= 3 ? 'Foot-Safe Protection Mode ON' : `Foot comfort logged: ${target.dataset.footScore}/5`);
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
      if (!draft.startedAt) draft.startedAt = Date.now();
      const idx = target.dataset.toggleWarmup;
      draft.warmupDone[idx] = !draft.warmupDone[idx];
      uiOpen.warmup = true;
      saveState();
      renderWorkout();
      return;
    }

    // AI Food & Form Coach buttons
    if (target.id === 'ai-log-now-btn' && aiFoodState.result) {
      const r = aiFoodState.result;
      const d = state.selectedNutritionDate || todayISO();
      state.mealsByDate[d] = state.mealsByDate[d] || [];
      state.mealsByDate[d].unshift({
        id: `meal_${Date.now()}`,
        name: r.name,
        calories: r.calories,
        protein: r.protein,
        carbs: r.carbs,
        fats: r.fats
      });
      aiFoodState.result = null;
      aiFoodState.photoPreviewUrl = '';
      aiFoodState.inputText = '';
      saveState();
      renderNutrition();
      showToast(`Logged ${r.name} (+${r.protein}g P)`);
      return;
    }

    if (target.id === 'ai-save-staple-btn' && aiFoodState.result) {
      const r = aiFoodState.result;
      state.staples.unshift({
        id: `custom_${Date.now()}`,
        name: r.name,
        calories: r.calories,
        protein: r.protein,
        carbs: r.carbs,
        fats: r.fats,
        tag: 'Veg'
      });
      saveState();
      renderNutrition();
      showToast(`Saved "${r.name}" to 1-tap staples!`);
      return;
    }

    if (target.dataset.openCoach) {
      const workout = DATA.workouts.find((w) => w.id === state.selectedWorkoutId);
      const draft = getDraftForWorkout(workout);
      const resolved = workout.exercises.map((b) => resolveExercise(b, draft));
      const ex = resolved.find((x) => x.id === target.dataset.openCoach);
      if (ex) openFormCoach(ex);
      return;
    }

    if (target.id === 'close-coach-btn') {
      closeFormCoach();
      return;
    }

    if (target.id === 'coach-capture-btn') {
      captureRepAndAnalyze();
      return;
    }

    if (target.id === 'coach-flip-btn') {
      formCoach.facingMode = formCoach.facingMode === 'user' ? 'environment' : 'user';
      startFormCoachStream();
      return;
    }

    if (target.id === 'coach-voice-btn') {
      formCoach.voiceEnabled = !formCoach.voiceEnabled;
      renderFormCoachModal();
      return;
    }

    if (target.id === 'coach-autoloop-btn') {
      if (formCoach.autoLoop) {
        clearInterval(formCoach.autoTimer);
        formCoach.autoTimer = null;
        formCoach.autoLoop = false;
        formCoach.autoChecksLeft = 0;
        renderFormCoachModal();
      } else {
        formCoach.autoLoop = true;
        formCoach.autoChecksLeft = AI_DAILY_LIMITS.maxAutoLoopChecks - 1;
        renderFormCoachModal();
        captureRepAndAnalyze();
        formCoach.autoTimer = setInterval(() => {
          if (!formCoach.open || !formCoach.autoLoop) return;
          if (formCoach.autoChecksLeft <= 0) {
            clearInterval(formCoach.autoTimer);
            formCoach.autoTimer = null;
            formCoach.autoLoop = false;
            renderFormCoachModal();
            showToast('Auto-Coach finished 4 checks (safety cap)');
            return;
          }
          if (!formCoach.analyzing) {
            formCoach.autoChecksLeft -= 1;
            captureRepAndAnalyze();
          }
        }, 6500);
      }
      return;
    }

    if (target.id === 'copy-gemini-live-prompt' && formCoach.exercise) {
      const prompt = `Watch me via live video as I perform ${formCoach.exercise.name}. Give me short, real-time spoken posture and tempo feedback while I lift. Key cue: ${formCoach.exercise.cue} Keep in mind I'm a beginner desk worker with mild plantar fasciitis in one foot.`;
      if (navigator.clipboard) {
        navigator.clipboard.writeText(prompt).then(() => showToast('Copied! Paste into Gemini Live Video.')).catch(() => showToast('Copy failed'));
      }
      return;
    }

    if (target.dataset.swapEx) {
      const workout = DATA.workouts.find((w) => w.id === state.selectedWorkoutId);
      const draft = getDraftForWorkout(workout);
      const baseId = target.dataset.swapEx;
      draft.swaps[baseId] = !draft.swaps[baseId];
      saveState();
      renderWorkout();
      showToast(draft.swaps[baseId] ? 'Swapped to alternative equipment' : 'Switched back to primary lift');
      return;
    }

    if (target.dataset.footOverride) {
      const workout = DATA.workouts.find((w) => w.id === state.selectedWorkoutId);
      const draft = getDraftForWorkout(workout);
      draft.footOverride[target.dataset.footOverride] = true;
      saveState();
      renderWorkout();
      return;
    }

    if (target.dataset.holdTimer) {
      startRestTimer(Number(target.dataset.holdTimer), 'HOLD TIMER');
      return;
    }

    if (target.dataset.toggleSet) {
      unlockAudio();
      const workout = DATA.workouts.find((w) => w.id === state.selectedWorkoutId);
      const draft = getDraftForWorkout(workout);
      if (!draft.startedAt) draft.startedAt = Date.now();
      const exId = target.dataset.toggleSet;
      const idx = Number(target.dataset.setIdx);
      const arr = draft.exercises[exId];
      const setObj = arr[idx];
      setObj.done = !setObj.done;

      // Smart gym auto-fill when completing a set
      if (setObj.done) {
        if (!setObj.reps) {
          const prevReps = idx > 0 && arr[idx - 1].reps ? arr[idx - 1].reps : (target.dataset.defaultRep || '10');
          setObj.reps = String(prevReps);
        }
        if (setObj.weight !== '') {
          for (let j = idx + 1; j < arr.length; j++) {
            if (!arr[j].done && arr[j].weight === '') {
              arr[j].weight = setObj.weight;
            }
          }
        }
      }

      saveState();
      renderWorkout();
      if (setObj.done) {
        startRestTimer(Number(target.dataset.rest) || 90, 'REST TIMER');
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

    if (target.dataset.removeSet) {
      const workout = DATA.workouts.find((w) => w.id === state.selectedWorkoutId);
      const draft = getDraftForWorkout(workout);
      const arr = draft.exercises[target.dataset.removeSet];
      if (arr && arr.length > 1) {
        arr.pop();
        saveState();
        renderWorkout();
      }
      return;
    }

    if (target.dataset.manualRest) {
      startRestTimer(Number(target.dataset.manualRest), 'REST TIMER');
      return;
    }

    if (target.id === 'cardio-timer-toggle') {
      const workout = DATA.workouts.find((w) => w.id === state.selectedWorkoutId);
      toggleCardioTimer(workout);
      return;
    }

    if (target.id === 'cardio-timer-reset') {
      const workout = DATA.workouts.find((w) => w.id === state.selectedWorkoutId);
      resetCardioTimer(workout);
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

    if (target.id === 'discard-draft-btn') {
      if (!confirmDiscardArmed) {
        confirmDiscardArmed = true;
        renderWorkout();
        return;
      }
      confirmDiscardArmed = false;
      delete state.draftWorkouts[state.selectedWorkoutId];
      stopRestTimer();
      saveState();
      renderWorkout();
      showToast('Draft cleared');
      return;
    }

    if (target.id === 'finish-workout-btn') {
      const workout = DATA.workouts.find((w) => w.id === state.selectedWorkoutId);
      const draft = getDraftForWorkout(workout);
      const resolvedList = workout.exercises.map((baseEx) => resolveExercise(baseEx, draft));
      const completedCount = resolvedList.reduce(
        (acc, ex) => acc + (draft.exercises[ex.id] || []).filter((s) => s.done).length,
        0
      );
      if (completedCount === 0 && !draft.cardioDone) {
        showToast('Check off at least 1 set before saving!');
        return;
      }
      const durationMin = draft.startedAt ? Math.max(1, Math.round((Date.now() - draft.startedAt) / 60000)) : null;
      const session = {
        id: `sess_${Date.now()}`,
        date: todayISO(),
        workoutId: workout.id,
        title: workout.title,
        durationMin,
        cardioDone: !!draft.cardioDone,
        exercises: resolvedList.map((ex) => ({
          id: ex.id,
          name: ex.name,
          weightMode: ex.weightMode || 'total',
          sets: (draft.exercises[ex.id] || []).map((s) => ({ ...s }))
        }))
      };
      state.workoutHistory.unshift(session);
      lastSavedRecap = {
        title: session.title,
        setsDone: completedCount,
        durationMin,
        volume: calcSessionVolume(session)
      };
      delete state.draftWorkouts[workout.id];
      stopRestTimer();
      saveState();
      showToast('Workout saved! Great session.');
      switchTab('progress');
      return;
    }

    if (target.id === 'dismiss-recap-btn') {
      lastSavedRecap = null;
      renderProgress();
      return;
    }

    // Nutrition actions
    if (target.dataset.nutriTab) {
      nutritionSubTab = target.dataset.nutriTab;
      renderNutrition();
      return;
    }

    if (target.id === 'toggle-manual-entry-btn') {
      aiFoodState.manualOpen = !aiFoodState.manualOpen;
      renderNutrition();
      return;
    }

    if (target.dataset.stapleFilter) {
      state.stapleFilter = target.dataset.stapleFilter;
      saveState();
      renderNutrition();
      return;
    }

    if (target.dataset.portionMult) {
      state.portionMult = Number(target.dataset.portionMult);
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

    if (target.id === 'copy-yesterday-btn') {
      const d = state.selectedNutritionDate || todayISO();
      const prev = shiftISO(d, -1);
      const prevMeals = state.mealsByDate[prev] || [];
      if (!prevMeals.length) return;
      state.mealsByDate[d] = state.mealsByDate[d] || [];
      prevMeals.forEach((m, i) => {
        state.mealsByDate[d].push({ ...m, id: `meal_${Date.now()}_${i}` });
      });
      saveState();
      renderNutrition();
      showToast(`Copied ${prevMeals.length} meals from yesterday!`);
      return;
    }

    if (target.dataset.deleteStaple) {
      state.staples = state.staples.filter((s) => s.id !== target.dataset.deleteStaple);
      saveState();
      renderNutrition();
      showToast('Custom staple removed');
      return;
    }

    if (target.dataset.quickStaple) {
      const staple = state.staples.find((s) => s.id === target.dataset.quickStaple);
      if (!staple) return;
      const mult = target.dataset.forceMult ? Number(target.dataset.forceMult) : (state.portionMult || 1);
      const d = state.selectedNutritionDate || todayISO();
      state.mealsByDate[d] = state.mealsByDate[d] || [];
      const cal = Math.round(staple.calories * mult);
      const pro = Math.round(staple.protein * mult);
      const carbs = Math.round((staple.carbs || 0) * mult);
      const fats = Math.round((staple.fats || 0) * mult);
      const label = mult === 1 ? staple.name : `${staple.name} (${mult}×)`;
      state.mealsByDate[d].unshift({
        id: `meal_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name: label,
        calories: cal,
        protein: pro,
        carbs,
        fats
      });
      saveState();
      renderNutrition();
      showToast(`+${pro}g P • ${label}`);
      return;
    }

    if (target.dataset.logTemplate) {
      const [tplIdx, mealIdx] = target.dataset.logTemplate.split(':').map(Number);
      const tpl = (DATA.indianMealTemplates || [])[tplIdx];
      const meal = tpl && tpl.meals[mealIdx];
      if (!meal) return;
      const d = state.selectedNutritionDate || todayISO();
      state.mealsByDate[d] = state.mealsByDate[d] || [];
      state.mealsByDate[d].unshift({
        id: `meal_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name: meal.name || meal.slot,
        calories: meal.cal,
        protein: meal.pro,
        carbs: meal.carbs || 0,
        fats: meal.fats || 0
      });
      saveState();
      renderNutrition();
      showToast(`Logged ${meal.slot} (+${meal.pro}g P)`);
      return;
    }

    if (target.dataset.dupMeal) {
      const d = state.selectedNutritionDate || todayISO();
      const orig = (state.mealsByDate[d] || []).find((m) => m.id === target.dataset.dupMeal);
      if (!orig) return;
      state.mealsByDate[d].unshift({
        ...orig,
        id: `meal_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
      });
      saveState();
      renderNutrition();
      showToast(`Added +1 ${orig.name}`);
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
        fats: fat,
        tag: 'Veg'
      });
      saveState();
      renderNutrition();
      showToast(`Saved "${name}" to 1-tap staples!`);
      return;
    }

    if (target.dataset.deleteSession) {
      state.workoutHistory = state.workoutHistory.filter((s) => s.id !== target.dataset.deleteSession);
      saveState();
      renderProgress();
      showToast('Session removed');
      return;
    }

    if (target.id === 'export-btn') {
      state.lastBackupDate = todayISO();
      saveState();
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `recompos-backup-${todayISO()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      renderPlan();
      showToast('Backup exported!');
      return;
    }

    if (target.id === 'reset-btn') {
      if (!confirmResetArmed) {
        confirmResetArmed = true;
        renderPlan();
        return;
      }
      confirmResetArmed = false;
      state = createDefaultState();
      lastSavedRecap = null;
      saveState();
      renderCurrentView();
      showToast('All data reset');
      return;
    }
  });

  // Live input handlers (zero re-render so keyboard stays smooth!)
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
      return;
    }

    if (inp.dataset.setupNote) {
      state.exerciseNotes[inp.dataset.setupNote] = inp.value;
      saveState();
      return;
    }

    if (inp.id === 'staple-search-input') {
      stapleSearchQuery = inp.value;
      const q = stapleSearchQuery.trim().toLowerCase();
      document.querySelectorAll('#staple-grid .staple-card-wrap').forEach((card) => {
        const hay = card.dataset.searchName || '';
        card.classList.toggle('hidden', q !== '' && !hay.includes(q));
      });
    }
  });

  // Select changes, AI Photo Upload & Backup file import
  document.addEventListener('change', (e) => {
    if (e.target.id === 'ai-food-photo-input' && e.target.files?.[0]) {
      const note = document.getElementById('ai-food-input')?.value.trim() || '';
      runAiFoodEstimate({ text: note, file: e.target.files[0] });
      return;
    }

    if (e.target.id === 'progress-lift-select') {
      state.selectedProgressLift = e.target.value;
      saveState();
      renderProgress();
      return;
    }

    if (e.target.id === 'import-file' && e.target.files?.[0]) {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          if (!parsed || typeof parsed !== 'object' || !parsed.settings) {
            throw new Error('Invalid backup file');
          }
          state = { ...createDefaultState(), ...parsed, selectedNutritionDate: todayISO() };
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

  // Form submissions
  document.addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.target;

    if (form.id === 'ai-food-form') {
      const q = document.getElementById('ai-food-input')?.value.trim() || '';
      if (!q) {
        showToast('Type a food or snap a photo first!');
        return;
      }
      runAiFoodEstimate({ text: q, file: null });
      return;
    }

    if (form.id === 'gemini-key-form') {
      state.ai = state.ai || {};
      state.ai.geminiApiKey = document.getElementById('gemini-key-input')?.value.trim() || '';
      saveState();
      renderPlan();
      showToast(state.ai.geminiApiKey ? 'Gemini API key saved!' : 'Gemini API key cleared');
      return;
    }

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
      aiFoodState.result = null;
      aiFoodState.photoPreviewUrl = '';
      aiFoodState.inputText = '';
      aiFoodState.manualOpen = false;
      nutritionSubTab = 'log';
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

    if (form.id === 'calendar-sync-form') {
      state.calendar.tripsUrl = document.getElementById('cal-trips-url').value.trim();
      state.calendar.scheduleUrl = document.getElementById('cal-sched-url').value.trim();
      state.calendar.lastError = '';
      if (!state.calendar.tripsUrl && !state.calendar.scheduleUrl) {
        state.calendar.syncedData = null;
        state.calendar.lastSyncMs = 0;
        saveState();
        renderPlan();
        showToast('Calendar links cleared');
        return;
      }
      saveState();
      syncAppleCalendar(true);
      return;
    }

    if (form.id === 'manual-trip-form') {
      const title = document.getElementById('trip-title').value.trim() || 'Trip';
      const startDate = document.getElementById('trip-start').value;
      const endDate = document.getElementById('trip-end').value;
      if (!startDate || !endDate || endDate < startDate) {
        showToast('Check start and end dates');
        return;
      }
      state.calendar.manualTrips = state.calendar.manualTrips || [];
      state.calendar.manualTrips.push({
        id: `trip_${Date.now()}`,
        title,
        startDate,
        endDate
      });
      state.calendar.manualTrips.sort((a, b) => a.startDate.localeCompare(b.startDate));
      saveState();
      renderPlan();
      showToast(`Added trip: ${title}`);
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

  // Service Worker registration
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  // Initial Boot
  switchTab(state.activeTab || 'today');
  syncAppleCalendar(false);
})();
