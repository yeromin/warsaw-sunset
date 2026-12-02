import { EVENING_STATE } from './evening.js';
import { MINUTE_MS, MINUTES_PER_HOUR, SECOND_MS, WARSAW_TIME_ZONE, createClockFormatter } from './time.js';

const MILESTONES = [
  { id: 'dawnFaint', label: 'First faint glow', color: '#a59be2' },
  { id: 'dawn', label: 'Getting light outdoors', color: '#98dce6' },
  { id: 'rise', label: 'Sunrise', color: '#ffe0a8' },
  { id: 'sunset', label: 'Sunset', color: '#ffbe78', evening: true },
  { id: 'civil', label: 'Looks dark', detail: 'civil dusk', color: '#e58c9a', evening: true },
  { id: 'nautical', label: 'Very dark', detail: 'nautical dusk', color: '#9478dc', evening: true },
  { id: 'dark', label: 'Fully dark', tooltip: 'Complete astronomical dark', color: '#7796e9', evening: true }
];

const SKY_PHASES = [
  { until: 'rise', label: 'Before sunrise', dot: '#9daded', colors: ['#030815', '#111c36', '#303553'] },
  { until: 'sunset', label: 'Daylight · approaching sunset', dot: '#ffcd87', colors: ['#183966', '#766185', '#f4a070'] },
  { until: 'civil', label: 'Civil twilight', dot: '#f6a4a8', colors: ['#121d46', '#553b76', '#b66a80'] },
  { until: 'nautical', label: 'Nautical twilight', dot: '#a78be8', colors: ['#0a1532', '#22234c', '#595075'] },
  { until: 'dark', label: 'Astronomical twilight', dot: '#8ea8ee', colors: ['#060d22', '#151b3c', '#32395c'] }
];
const NIGHT_SKY = { label: 'Astronomical night', dot: '#86a6ff', colors: ['#030817', '#0c1530', '#1c2945'] };
const SUN_POSITION = { startX: 7, travelX: 86, horizonY: 76, arcHeight: 53, descent: 65 };
const STAR_COUNT = 65;
const STAR_SEED = 54;
const STAR_MODULUS = 2_147_483_647;

const EVENING_COPY = {
  [EVENING_STATE.normal]: { label: 'Normal' },
  [EVENING_STATE.windDown]: { label: 'Wind-down', hint: 'Time to wind down. Put screens away and get ready for bed.' },
  [EVENING_STATE.bedtime]: { label: 'Bedtime', hint: 'Time to go to bed. Rest well — your next day can wait.' }
};

const SOLAR_REFERENCE_URL = 'https://www.timeanddate.com/sun/';
const warsawClock = createClockFormatter(WARSAW_TIME_ZONE);
const warsawDate = new Intl.DateTimeFormat('en-GB', {
  timeZone: WARSAW_TIME_ZONE, weekday: 'long', day: 'numeric', month: 'long'
});
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function countdown(milliseconds) {
  const totalMinutes = Math.max(0, Math.ceil(milliseconds / MINUTE_MS));
  const hours = Math.floor(totalMinutes / MINUTES_PER_HOUR);
  const minutes = totalMinutes % MINUTES_PER_HOUR;
  return [hours, minutes].map(value => String(value).padStart(2, '0')).join(':');
}

function relative(milliseconds) {
  if (milliseconds <= 0) return 'Already passed';
  const minutes = Math.ceil(milliseconds / MINUTE_MS);
  if (minutes < MINUTES_PER_HOUR) return `In ${minutes} min`;
  const hours = Math.floor(minutes / MINUTES_PER_HOUR);
  return `In ${hours}h ${String(minutes % MINUTES_PER_HOUR).padStart(2, '0')}m`;
}

function pointRelative(milliseconds) {
  if (Math.abs(milliseconds) < SECOND_MS) return 'Happening now';
  return milliseconds > 0 ? 'In ' + countdown(milliseconds) : countdown(-milliseconds) + ' ago';
}

function createStars(document, container) {
  let seed = STAR_SEED;
  function random() {
    seed = (seed * 16_807) % STAR_MODULUS;
    return seed / STAR_MODULUS;
  }
  for (let i = 0; i < STAR_COUNT; i++) {
    const star = document.createElement('i');
    const size = random() * 1.8 + .7;
    star.className = 'star';
    star.style.cssText = `left:${random() * 99}%;top:${random() * 72}%;width:${size}px;height:${size}px;animation-delay:${random() * 3}s;animation-duration:${2 + random() * 3}s`;
    container.appendChild(star);
  }
}

function createMilestones(element) {
  const track = element('track');
  const eveningRows = element('evening-milestones');
  const pointTemplate = element('timeline-point-template').content.firstElementChild;
  const rowTemplate = element('milestone-template').content.firstElementChild;

  return MILESTONES.map(({ id, label, detail, tooltip, color, evening }) => {
    const title = tooltip ?? (detail ? `${label} · ${detail}` : label);
    const point = pointTemplate.cloneNode(true);
    point.id = `point-${id}`;
    point.classList.add(evening ? 'edge-end' : 'edge-start');
    point.style.setProperty('--point-color', color);
    point.setAttribute('aria-label', title);
    point.querySelector('.tip-title').textContent = title;
    const tipTime = point.querySelector('.tip-time');
    const tipRemaining = point.querySelector('.tip-relative');
    tipTime.id = `tip-time-${id}`;
    tipRemaining.id = `tip-relative-${id}`;
    track.appendChild(point);

    let eveningRow;
    if (evening) {
      const row = rowTemplate.cloneNode(true);
      row.id = `mile-${id}`;
      row.querySelector('.m-dot').style.setProperty('--color', color);
      row.querySelector('.m-title').textContent = label;
      const time = row.querySelector('.m-time');
      const remaining = row.querySelector('.m-relative');
      time.id = `time-${id}`;
      remaining.id = `rel-${id}`;
      eveningRows.appendChild(row);
      eveningRow = { row, time, remaining };
    }

    return { id, title, point, tipTime, tipRemaining, eveningRow };
  });
}

export function createDashboardView(document) {
  const element = id => document.getElementById(id);
  const milestones = createMilestones(element);
  createStars(document, element('stars'));

  let clock, shortDate;
  const formatTime = timestamp => Number.isFinite(timestamp) ? clock.format(timestamp) : '—';
  const formatDate = timestamp => shortDate.format(timestamp).toUpperCase();

  function setCity({ name, zone, reference }) {
    clock = createClockFormatter(zone);
    shortDate = new Intl.DateTimeFormat('en-US', { timeZone: zone, weekday: 'short', month: 'short', day: '2-digit' });
    document.title = `${name} Sunset · Live Countdown`;
    element('local-time-note').textContent = `Live countdown · ${name} local time · Updated every second`;
    element('solar-reference').href = SOLAR_REFERENCE_URL + reference;
  }

  function setEveningSchedule({ windDown, bedtime }) {
    element('sleep-wind-down-time').textContent = windDown;
    element('sleep-bedtime').textContent = bedtime;
    element('sleep-target-time').textContent = bedtime;
  }

  function renderSolar(now, today, tomorrow, hasDark) {
    element('clock').textContent = formatTime(now);
    element('date-label').textContent = formatDate(now);
    element('rise-label').textContent = '✧ First glow ' + formatTime(today.dawnFaint);

    const beforeDawn = now < today.dawn;
    const beforeSunset = now < today.sunset;
    const beforeDark = now < today.dark;
    const nextDawn = beforeDawn ? today.dawn : tomorrow.dawn;
    const nextSunset = beforeSunset ? today.sunset : tomorrow.sunset;
    element('dawn-count').textContent = countdown(nextDawn - now);
    element('dawn-sub').textContent = 'Civil dawn · ' + (beforeDawn ? 'Today ' : 'Tomorrow ') + formatTime(nextDawn);
    element('sun-count').textContent = countdown(nextSunset - now);
    element('sun-sub').textContent = (beforeSunset ? 'Today ' : 'Tomorrow ') + formatTime(nextSunset);
    element('dark-count').textContent = !hasDark ? 'No full darkness' : beforeDark ? countdown(today.dark - now) : 'Night is here';
    element('dark-count').classList.toggle('words', !beforeDark);
    element('dark-sub').textContent = hasDark
      ? 'Astronomical night begins at ' + formatTime(today.dark) : 'The Sun stays above −18° tonight';

    const thisMorning = now < today.rise;
    const morning = thisMorning ? today : tomorrow;
    const morningDawnPassed = now >= morning.dawn;
    element('morning-date').textContent = (thisMorning ? 'THIS MORNING · ' : 'TOMORROW · ') + formatDate(morning.rise);
    element('morning-faint').textContent = formatTime(morning.dawnFaint);
    element('morning-light').textContent = formatTime(morning.dawn);
    element('morning-sunrise').textContent = formatTime(morning.rise);
    element('morning-count-label').textContent = morningDawnPassed ? 'It is getting light outside now' : 'Until outdoor light';
    element('morning-count').textContent = morningDawnPassed ? 'Now' : countdown(morning.dawn - now);
  }

  function renderEvening(now, rest, { windDown }) {
    const copy = EVENING_COPY[rest.state];
    element('wall-clock').textContent = warsawClock.format(now);
    element('wall-date').textContent = warsawDate.format(now);
    element('sleep-card').setAttribute('data-state', rest.state);
    element('sleep-state').textContent = copy.label;
    element('sleep-count').textContent = countdown(rest.remaining);
    element('sleep-hint').textContent = copy.hint ?? `At ${windDown}, dim the lights and start winding down.`;
    const progress = element('sleep-progress');
    progress.style.setProperty('--sleep-progress', rest.progress + '%');
    progress.setAttribute('aria-valuenow', Math.round(rest.progress));
  }

  function renderSky(now, times, hasDark) {
    const phase = SKY_PHASES.find(({ until }) => now < times[until] || (until === 'dark' && !hasDark)) ?? NIGHT_SKY;
    const [top, mid, low] = phase.colors;
    const sky = element('scene').style;
    sky.setProperty('--top', top);
    sky.setProperty('--mid', mid);
    sky.setProperty('--low', low);
    element('phase-text').textContent = phase.label;
    element('phase-dot').style.background = phase.dot;

    const beforeSunrise = now < times.rise;
    const starlight = clamp((now - times.sunset) / (times.nautical - times.sunset), 0, .9);
    element('stars').style.opacity = beforeSunrise ? .85 : starlight;
    const sunProgress = clamp((now - times.rise) / (times.sunset - times.rise), 0, 1);
    const duskProgress = now > times.sunset ? clamp((now - times.sunset) / (times.civil - times.sunset), 0, 1) : 0;
    const sun = element('sun').style;
    sun.left = (SUN_POSITION.startX + SUN_POSITION.travelX * sunProgress) + '%';
    sun.top = (SUN_POSITION.horizonY - SUN_POSITION.arcHeight * Math.sin(Math.PI * sunProgress) +
      duskProgress * SUN_POSITION.descent) + '%';
    sun.opacity = beforeSunrise ? 0 : 1 - duskProgress;
  }

  function renderTimeline(now, times, hasDark) {
    const start = times.dawnFaint;
    const end = hasDark ? times.dark : times.nautical;
    const position = timestamp => clamp((timestamp - start) / (end - start) * 100, 0, 100) + '%';
    element('timeline-end-label').textContent = hasDark ? '✦ Complete darkness' : '✦ Nautical dusk';
    element('track').style.setProperty('--progress', position(now));

    let previousEveningTime = times.rise;
    for (const { id, title, point, tipTime, tipRemaining, eveningRow } of milestones) {
      const timestamp = times[id];
      const time = formatTime(timestamp);
      const occurs = Number.isFinite(timestamp);
      point.hidden = !occurs;
      if (occurs) {
        const remaining = pointRelative(timestamp - now);
        point.style.left = position(timestamp);
        point.classList.toggle('past', now >= timestamp);
        tipTime.textContent = time;
        tipRemaining.textContent = remaining;
        point.setAttribute('aria-label', `${title} at ${time}. ${remaining}`);
      }

      if (eveningRow) {
        eveningRow.time.textContent = time;
        eveningRow.remaining.textContent = occurs ? relative(timestamp - now) : 'Not reached tonight';
        eveningRow.row.classList.toggle('active', now >= previousEveningTime && now < timestamp);
        previousEveningTime = timestamp;
      }
    }
  }

  function render({ now, today, tomorrow, rest, eveningSchedule }) {
    const hasDark = Number.isFinite(today.dark);
    renderSolar(now, today, tomorrow, hasDark);
    renderEvening(now, rest, eveningSchedule);
    renderSky(now, today, hasDark);
    renderTimeline(now, today, hasDark);
  }

  return { setCity, setEveningSchedule, render };
}
