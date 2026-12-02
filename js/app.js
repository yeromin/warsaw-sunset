import { CITIES, DEFAULT_CITY } from './cities.js';
import {
  DEFAULT_EVENING_SCHEDULE, getEveningEvents, getEveningState, getRoutineDay, makeEveningSchedule
} from './evening.js';
import { getSchedule, nextDay } from './solar.js';
import { SECOND_MS, createCalendarFormatter, localDate } from './time.js';
import { createDashboardView } from './view.js';

const STORAGE_KEYS = { city: 'sunset-city', evening: 'sunset-evening-schedule' };

export function startDashboard(browser) {
  const { document } = browser;
  const element = id => document.getElementById(id);
  const view = createDashboardView(document);

  let city, calendar, dateKey, today, tomorrow;
  let eveningSchedule = readEveningSchedule();
  let eveningEvents;

  function readPreference(key) {
    try { return browser.localStorage.getItem(key); } catch { return null; }
  }

  function savePreference(key, value) {
    try {
      browser.localStorage.setItem(key, value);
      return true;
    } catch { return false; }
  }

  function readEveningSchedule() {
    try {
      const saved = JSON.parse(readPreference(STORAGE_KEYS.evening));
      return makeEveningSchedule(saved?.windDown, saved?.bedtime) ?? DEFAULT_EVENING_SCHEDULE;
    } catch { return DEFAULT_EVENING_SCHEDULE; }
  }

  function tick() {
    const now = browser.Date.now();
    const day = localDate(now, calendar);
    const key = `${city.id}-${day.y}-${day.m}-${day.d}`;
    if (key !== dateKey) {
      dateKey = key;
      today = getSchedule(day, city);
      tomorrow = getSchedule(nextDay(day), city);
    }

    const routineDay = getRoutineDay(now);
    if (eveningEvents?.routineDay !== routineDay) {
      eveningEvents = getEveningEvents(routineDay, eveningSchedule);
    }
    view.render({ now, today, tomorrow, rest: getEveningState(now, eveningEvents), eveningSchedule });
  }

  const citySelect = element('city-select');
  citySelect.replaceChildren(...CITIES.map(({ id, name, country }) => {
    const option = document.createElement('option');
    option.value = id;
    option.textContent = `${name}, ${country}`;
    return option;
  }));

  function selectCity(id) {
    city = CITIES.find(item => item.id === id) ?? DEFAULT_CITY;
    calendar = createCalendarFormatter(city.zone);
    citySelect.value = city.id;
    view.setCity(city);
    tick();
  }

  citySelect.addEventListener('change', () => {
    selectCity(citySelect.value);
    savePreference(STORAGE_KEYS.city, city.id);
  });

  const sleepEdit = element('sleep-edit');
  const sleepDialog = element('sleep-settings');
  const sleepForm = element('sleep-settings-form');
  const windDownInput = element('sleep-wind-down-input');
  const bedtimeInput = element('sleep-bedtime-input');
  const sleepError = element('sleep-settings-error');

  function clearSleepError() {
    sleepError.hidden = true;
    bedtimeInput.removeAttribute('aria-invalid');
  }

  view.setEveningSchedule(eveningSchedule);
  sleepEdit.addEventListener('click', () => {
    windDownInput.value = eveningSchedule.windDown;
    bedtimeInput.value = eveningSchedule.bedtime;
    clearSleepError();
    sleepDialog.showModal();
  });
  sleepEdit.hidden = false;
  element('sleep-settings-cancel').addEventListener('click', () => sleepDialog.close());
  sleepForm.addEventListener('input', clearSleepError);
  sleepForm.addEventListener('submit', event => {
    event.preventDefault();
    const updated = makeEveningSchedule(windDownInput.value, bedtimeInput.value);
    if (!updated) {
      sleepError.hidden = false;
      bedtimeInput.setAttribute('aria-invalid', 'true');
      bedtimeInput.focus();
      return;
    }

    const { windDown, bedtime } = updated;
    const remembered = savePreference(STORAGE_KEYS.evening, JSON.stringify({ windDown, bedtime }));
    eveningSchedule = updated;
    eveningEvents = undefined;
    view.setEveningSchedule(eveningSchedule);
    tick();
    sleepDialog.close();
    element('sleep-save-note').hidden = remembered;
  });

  selectCity(readPreference(STORAGE_KEYS.city));
  setupFullscreen(document, element('fullscreen'));
  browser.setInterval(tick, SECOND_MS);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) tick();
  });
}

function setupFullscreen(document, button) {
  button.hidden = !document.fullscreenEnabled;
  button.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      button.title = 'Full screen is unavailable in this browser window';
    }
  });
  document.addEventListener('fullscreenchange', () => {
    const label = document.fullscreenElement ? 'Exit full screen' : 'Enter full screen';
    button.setAttribute('aria-label', label);
    button.title = label;
  });
}

if (typeof window !== 'undefined') startDashboard(window);
