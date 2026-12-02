import {
  DAY_MS, HOUR_MS, MINUTE_MS, WARSAW_TIME_ZONE, createDateTimeFormatter, numericDateParts
} from './time.js';

const ROUTINE_RESET_TIME = 6 * HOUR_MS;
const DEFAULT_PROGRESS_START = 18 * HOUR_MS;
const TIME_PATTERN = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
const warsawDateTime = createDateTimeFormatter(WARSAW_TIME_ZONE);

export const EVENING_STATE = { normal: 'normal', windDown: 'wind-down', bedtime: 'sleep-now' };

function routineOffset(time) {
  const [hour, minute] = time.split(':').map(Number);
  const offset = hour * HOUR_MS + minute * MINUTE_MS;
  return offset < ROUTINE_RESET_TIME ? offset + DAY_MS : offset;
}

export function makeEveningSchedule(windDown, bedtime) {
  if (typeof windDown !== 'string' || typeof bedtime !== 'string' ||
      !TIME_PATTERN.test(windDown) || !TIME_PATTERN.test(bedtime)) return null;
  const windDownOffset = routineOffset(windDown);
  const bedtimeOffset = routineOffset(bedtime);
  if (windDownOffset >= bedtimeOffset) return null;
  return { windDown, bedtime, windDownOffset, bedtimeOffset };
}

export const DEFAULT_EVENING_SCHEDULE = makeEveningSchedule('21:30', '22:00');

function warsawWallTime(timestamp) {
  const { year, month, day, hour, minute, second } = numericDateParts(warsawDateTime, timestamp);
  return Date.UTC(year, month - 1, day, hour, minute, second);
}

function warsawInstant(wallTime) {
  // Check the UTC offsets on both sides of any daylight-saving change.
  const before = wallTime - DAY_MS;
  const after = wallTime + DAY_MS;
  const withEarlierOffset = wallTime - (warsawWallTime(before) - before);
  const withLaterOffset = wallTime - (warsawWallTime(after) - after);
  if (withEarlierOffset === withLaterOffset || warsawWallTime(withEarlierOffset) === wallTime) return withEarlierOffset;
  if (warsawWallTime(withLaterOffset) === wallTime) return withLaterOffset;
  // A missing local time moves forward by the clock change.
  return Math.max(withEarlierOffset, withLaterOffset);
}

export function getRoutineDay(now) {
  return Math.floor((warsawWallTime(now) - ROUTINE_RESET_TIME) / DAY_MS) * DAY_MS;
}

export function getEveningEvents(routineDay, schedule) {
  const bedtime = warsawInstant(routineDay + schedule.bedtimeOffset);
  const windDown = Math.min(bedtime, warsawInstant(routineDay + schedule.windDownOffset));
  const progressStart = Math.min(windDown, warsawInstant(routineDay + DEFAULT_PROGRESS_START));
  return { routineDay, bedtime, windDown, progressStart };
}

export function getEveningState(now, { bedtime, windDown, progressStart }) {
  if (now >= bedtime) return { state: EVENING_STATE.bedtime, remaining: 0, progress: 100 };
  return {
    state: now >= windDown ? EVENING_STATE.windDown : EVENING_STATE.normal,
    remaining: bedtime - now,
    progress: now > progressStart ? (now - progressStart) / (bedtime - progressStart) * 100 : 0
  };
}
