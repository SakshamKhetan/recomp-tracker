// Vercel Serverless Function: /api/calendar
// Fetches and parses read-only iCloud / Google / Outlook .ics feeds safely.
// Detects active/upcoming trips AND computes today's best free 75-min gym window.

const ALLOWED_HOST_PATTERNS = [
  /(^|\.)icloud\.com$/i,
  /(^|\.)apple\.com$/i,
  /^calendar\.google\.com$/i,
  /^outlook\.live\.com$/i,
  /^outlook\.office365\.com$/i
];

const TRIP_KEYWORDS = /\b(trip|travel|flight|vacation|holiday|pto|ooo|out of office|getaway|retreat|visiting)\b/i;

function normalizeAndValidateUrl(raw) {
  if (!raw || typeof raw !== 'string') return null;
  let cleaned = raw.trim().replace(/^webcal:\/\//i, 'https://');
  try {
    const u = new URL(cleaned);
    if (u.protocol !== 'https:') return null;
    const okHost = ALLOWED_HOST_PATTERNS.some((re) => re.test(u.hostname));
    if (!okHost) return null;
    return u.toString();
  } catch {
    return null;
  }
}

function unfoldIcs(text) {
  return String(text || '').replace(/\r\n[ \t]/g, '').replace(/\n[ \t]/g, '');
}

function parseIcsDate(rawVal, paramStr, tzOffsetMin) {
  const val = (rawVal || '').trim();
  const isDateOnly = /VALUE=DATE\b/i.test(paramStr || '') || /^\d{8}$/.test(val);
  if (isDateOnly) {
    const m = val.match(/^(\d{4})(\d{2})(\d{2})/);
    if (!m) return null;
    return {
      allDay: true,
      isoDate: `${m[1]}-${m[2]}-${m[3]}`,
      minutesFromMidnight: 0
    };
  }
  const m = val.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})(Z?)$/);
  if (!m) return null;
  const [, y, mo, d, hh, mm, ss, isUtc] = m;
  if (isUtc === 'Z') {
    const utcMs = Date.UTC(Number(y), Number(mo) - 1, Number(d), Number(hh), Number(mm), Number(ss));
    // tzOffsetMin is JS getTimezoneOffset() (e.g., +360 for CST UTC-6)
    const localMs = utcMs - tzOffsetMin * 60000;
    const ld = new Date(localMs);
    const isoDate = `${ld.getUTCFullYear()}-${String(ld.getUTCMonth() + 1).padStart(2, '0')}-${String(ld.getUTCDate()).padStart(2, '0')}`;
    return {
      allDay: false,
      isoDate,
      minutesFromMidnight: ld.getUTCHours() * 60 + ld.getUTCMinutes()
    };
  }
  // Floating or TZID local wall time
  return {
    allDay: false,
    isoDate: `${y}-${mo}-${d}`,
    minutesFromMidnight: Number(hh) * 60 + Number(mm)
  };
}

function shiftIso(iso, deltaDays) {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`;
}

function unescapeIcsText(s) {
  return String(s || '')
    .replace(/\\n/gi, ' ')
    .replace(/\\,/g, ',')
    .replace(/\\;/g, ';')
    .replace(/\\\\/g, '\\')
    .trim();
}

function parseEvents(icsText, tzOffsetMin) {
  const lines = unfoldIcs(icsText).split(/\r?\n/);
  const events = [];
  let cur = null;

  for (const line of lines) {
    if (line === 'BEGIN:VEVENT') {
      cur = {};
    } else if (line === 'END:VEVENT') {
      if (cur && cur.start && cur.status !== 'CANCELLED') {
        if (!cur.end) {
          cur.end = cur.start.allDay
            ? { allDay: true, isoDate: shiftIso(cur.start.isoDate, 1), minutesFromMidnight: 0 }
            : { allDay: false, isoDate: cur.start.isoDate, minutesFromMidnight: Math.min(1440, cur.start.minutesFromMidnight + 60) };
        }
        events.push(cur);
      }
      cur = null;
    } else if (cur) {
      const colonIdx = line.indexOf(':');
      if (colonIdx === -1) continue;
      const left = line.slice(0, colonIdx);
      const val = line.slice(colonIdx + 1);
      const [rawKey, ...paramParts] = left.split(';');
      const key = rawKey.toUpperCase();
      const params = paramParts.join(';');

      if (key === 'SUMMARY') cur.title = unescapeIcsText(val);
      else if (key === 'STATUS') cur.status = val.trim().toUpperCase();
      else if (key === 'DTSTART') cur.start = parseIcsDate(val, params, tzOffsetMin);
      else if (key === 'DTEND') cur.end = parseIcsDate(val, params, tzOffsetMin);
    }
  }
  return events;
}

function formatMinTo12h(min) {
  const clamped = Math.max(0, Math.min(1439, Math.round(min)));
  const h24 = Math.floor(clamped / 60);
  const m = clamped % 60;
  const ampm = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 || 12;
  return `${h12}:${String(m).padStart(2, '0')} ${ampm}`;
}

function findBestGymSlot(busyIntervals, durationMin = 75) {
  // Merge busy intervals within day [0, 1440]
  const sorted = busyIntervals
    .map((b) => [Math.max(0, b.startMin - 15), Math.min(1440, b.endMin + 15)]) // 15-min buffer around events
    .sort((a, b) => a[0] - b[0]);

  const merged = [];
  for (const iv of sorted) {
    if (!merged.length || iv[0] > merged[merged.length - 1][1]) {
      merged.push([...iv]);
    } else {
      merged[merged.length - 1][1] = Math.max(merged[merged.length - 1][1], iv[1]);
    }
  }

  // Search windows in priority order:
  // 1) Preferred Evening (5:00 PM - 9:45 PM)
  // 2) Morning (6:30 AM - 9:30 AM)
  // 3) Midday (11:30 AM - 5:00 PM)
  const windows = [
    { start: 17 * 60, end: 21 * 60 + 45, label: 'Evening' },
    { start: 6 * 60 + 30, end: 9 * 60 + 30, label: 'Morning' },
    { start: 11 * 60 + 30, end: 17 * 60, label: 'Midday' }
  ];

  for (const win of windows) {
    let cursor = win.start;
    for (const [bStart, bEnd] of merged) {
      if (bEnd <= cursor) continue;
      if (bStart >= win.end) break;
      if (bStart - cursor >= durationMin) {
        return {
          startMin: cursor,
          endMin: cursor + durationMin,
          windowLabel: win.label,
          label: `${formatMinTo12h(cursor)} – ${formatMinTo12h(cursor + durationMin)}`
        };
      }
      cursor = Math.max(cursor, bEnd);
    }
    if (win.end - cursor >= durationMin) {
      return {
        startMin: cursor,
        endMin: cursor + durationMin,
        windowLabel: win.label,
        label: `${formatMinTo12h(cursor)} – ${formatMinTo12h(cursor + durationMin)}`
      };
    }
  }
  return null;
}

async function fetchIcs(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'RecompOS-CalendarSync/1.0' }
  });
  if (!res.ok) throw new Error(`Calendar feed returned HTTP ${res.status}`);
  return await res.text();
}

function normalizeTripBounds(ev) {
  // In ICS, all-day DTEND is exclusive (e.g., Dec 23 to Dec 28 means away Dec 23..27, back Dec 28)
  const startDate = ev.start.isoDate;
  let endDateInclusive = ev.end.isoDate;
  let returnDate = ev.end.isoDate;
  if (ev.start.allDay || ev.end.allDay) {
    endDateInclusive = shiftIso(ev.end.isoDate, -1);
    if (endDateInclusive < startDate) endDateInclusive = startDate;
    returnDate = shiftIso(endDateInclusive, 1);
  } else {
    returnDate = shiftIso(endDateInclusive, 1);
  }
  return {
    title: ev.title || 'Trip',
    startDate,
    endDate: endDateInclusive,
    returnDate
  };
}

function analyzeCalendarData({ tripEvents = [], scheduleEvents = [], todayIso }) {
  const allTrips = [];

  // Every event in the dedicated Trips calendar counts as a trip
  tripEvents.forEach((ev) => allTrips.push(normalizeTripBounds(ev)));

  // Also detect multi-day or travel-keyword events in main schedule calendar
  scheduleEvents.forEach((ev) => {
    const title = ev.title || '';
    const isMultiDayAllDay = ev.start.allDay && ev.end.isoDate > shiftIso(ev.start.isoDate, 1);
    if (TRIP_KEYWORDS.test(title) || isMultiDayAllDay) {
      allTrips.push(normalizeTripBounds(ev));
    }
  });

  // Deduplicate and sort trips
  allTrips.sort((a, b) => a.startDate.localeCompare(b.startDate));

  const activeTrip = allTrips.find((t) => todayIso >= t.startDate && todayIso <= t.endDate) || null;
  const upcomingTrips = allTrips.filter((t) => t.startDate > todayIso).slice(0, 4);

  // Today's timed events from main schedule calendar
  const todayTimed = scheduleEvents
    .filter((ev) => !ev.start.allDay && ev.start.isoDate === todayIso && !TRIP_KEYWORDS.test(ev.title || ''))
    .map((ev) => ({
      title: ev.title || 'Busy',
      startMin: ev.start.minutesFromMidnight,
      endMin: ev.end.isoDate === todayIso ? ev.end.minutesFromMidnight : 1440,
      startLabel: formatMinTo12h(ev.start.minutesFromMidnight),
      endLabel: formatMinTo12h(ev.end.isoDate === todayIso ? ev.end.minutesFromMidnight : 1440)
    }))
    .filter((ev) => ev.endMin > ev.startMin)
    .sort((a, b) => a.startMin - b.startMin);

  const suggestedSlot = scheduleEvents.length ? findBestGymSlot(todayTimed, 75) : null;

  return {
    syncedAt: new Date().toISOString(),
    todayIso,
    activeTrip,
    upcomingTrips,
    todayEvents: todayTimed,
    suggestedSlot
  };
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const rawTripsUrl = req.query.tripsUrl || '';
  const rawScheduleUrl = req.query.scheduleUrl || '';
  const todayIso = /^\d{4}-\d{2}-\d{2}$/.test(req.query.today || '')
    ? req.query.today
    : new Date().toISOString().slice(0, 10);
  const tzOffsetMin = Number.isFinite(Number(req.query.tzOffset)) ? Number(req.query.tzOffset) : 0;

  const tripsUrl = rawTripsUrl ? normalizeAndValidateUrl(rawTripsUrl) : null;
  const scheduleUrl = rawScheduleUrl ? normalizeAndValidateUrl(rawScheduleUrl) : null;

  if (rawTripsUrl && !tripsUrl) {
    return res.status(400).json({ error: 'Trips calendar URL must be a valid iCloud, Google, or Outlook HTTPS/webcal link.' });
  }
  if (rawScheduleUrl && !scheduleUrl) {
    return res.status(400).json({ error: 'Schedule calendar URL must be a valid iCloud, Google, or Outlook HTTPS/webcal link.' });
  }
  if (!tripsUrl && !scheduleUrl) {
    return res.status(400).json({ error: 'Provide at least one calendar URL.' });
  }

  try {
    const [tripsIcs, scheduleIcs] = await Promise.all([
      tripsUrl ? fetchIcs(tripsUrl) : Promise.resolve(''),
      scheduleUrl ? fetchIcs(scheduleUrl) : Promise.resolve('')
    ]);

    const tripEvents = tripsIcs ? parseEvents(tripsIcs, tzOffsetMin) : [];
    const scheduleEvents = scheduleIcs ? parseEvents(scheduleIcs, tzOffsetMin) : [];
    const result = analyzeCalendarData({ tripEvents, scheduleEvents, todayIso });

    return res.status(200).json(result);
  } catch (err) {
    return res.status(502).json({ error: err.message || 'Could not read calendar feed.' });
  }
};

// Export helpers for local unit testing
module.exports._test = { parseEvents, analyzeCalendarData, findBestGymSlot, normalizeAndValidateUrl };
