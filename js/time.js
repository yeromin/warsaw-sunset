export const WARSAW_TIME_ZONE = 'Europe/Warsaw';
const SECONDS_PER_MINUTE = 60;
export const SECOND_MS = 1_000;
export const MINUTES_PER_HOUR = 60;
export const HOURS_PER_DAY = 24;
export const MINUTE_MS = SECONDS_PER_MINUTE * SECOND_MS;
export const HOUR_MS = MINUTES_PER_HOUR * MINUTE_MS;
export const DAY_MS = HOURS_PER_DAY * HOUR_MS;

const DATE_PARTS = { year: 'numeric', month: '2-digit', day: '2-digit' };
const CLOCK_PARTS = { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' };

export function createClockFormatter(timeZone) {
  return new Intl.DateTimeFormat('en-GB', { timeZone, ...CLOCK_PARTS });
}

export function createCalendarFormatter(timeZone) {
  return new Intl.DateTimeFormat('en-GB', { timeZone, ...DATE_PARTS });
}

export function createDateTimeFormatter(timeZone) {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone, ...DATE_PARTS, ...CLOCK_PARTS, second: '2-digit'
  });
}

export function numericDateParts(formatter, timestamp) {
  return Object.fromEntries(formatter.formatToParts(timestamp)
    .filter(part => part.type !== 'literal')
    .map(part => [part.type, Number(part.value)]));
}

export function localDate(timestamp, formatter) {
  const { year, month, day } = numericDateParts(formatter, timestamp);
  return { y: year, m: month, d: day };
}
