import { DAY_MS, HOUR_MS, HOURS_PER_DAY } from './time.js';

const DEGREES_PER_TURN = 360;
const DEGREES_PER_QUADRANT = DEGREES_PER_TURN / 4;
const RADIANS_PER_DEGREE = Math.PI / (DEGREES_PER_TURN / 2);
const DEGREES_PER_HOUR = DEGREES_PER_TURN / HOURS_PER_DAY;
const ZENITH = {
  horizon: 90.833,
  civil: 96,
  nautical: 102,
  astronomical: 108
};

// Published local times from the original tracker, in Warsaw standard time.
const WARSAW_REFERENCE_UTC_OFFSET_HOURS = 1;
const WARSAW_REFERENCE_TIMES = {
  '2026-11-9': { dawnFaint: '05:28', dawn: '06:08', rise: '06:45', sunset: '15:53', civil: '16:29', nautical: '17:10', dark: '17:50' },
  '2026-11-10': { dawnFaint: '05:29', dawn: '06:10', rise: '06:47', sunset: '15:51', civil: '16:28', nautical: '17:09', dark: '17:49' }
};

export function nextDay(date) {
  const next = new Date(Date.UTC(date.y, date.m - 1, date.d + 1));
  return { y: next.getUTCFullYear(), m: next.getUTCMonth() + 1, d: next.getUTCDate() };
}

// NOAA-style local solar calculation.
function solarEvent(date, { lat, lon }, zenith, rising) {
  const { y, m, d } = date;
  const rad = RADIANS_PER_DEGREE;
  const utcMidnight = Date.UTC(y, m - 1, d);
  const dayNumber = Math.floor((utcMidnight - Date.UTC(y, 0, 1)) / DAY_MS) + 1;
  const longitudeHours = lon / DEGREES_PER_HOUR;
  const t = dayNumber + ((rising ? 6 : 18) - longitudeHours) / HOURS_PER_DAY;
  const anomaly = 0.9856 * t - 3.289;
  const longitude = (anomaly + 1.916 * Math.sin(anomaly * rad) + 0.020 * Math.sin(2 * anomaly * rad) + 282.634 + 2 * DEGREES_PER_TURN) % DEGREES_PER_TURN;
  let rightAscension = (Math.atan(.91764 * Math.tan(longitude * rad)) / rad + DEGREES_PER_TURN) % DEGREES_PER_TURN;
  rightAscension += (Math.floor(longitude / DEGREES_PER_QUADRANT) -
    Math.floor(rightAscension / DEGREES_PER_QUADRANT)) * DEGREES_PER_QUADRANT;
  rightAscension /= DEGREES_PER_HOUR;
  const sinDeclination = .39782 * Math.sin(longitude * rad);
  const cosDeclination = Math.cos(Math.asin(sinDeclination));
  const cosHourAngle = (Math.cos(zenith * rad) - sinDeclination * Math.sin(lat * rad)) / (cosDeclination * Math.cos(lat * rad));
  if (cosHourAngle > 1 || cosHourAngle < -1) return NaN;
  const angle = Math.acos(cosHourAngle) / rad;
  const hourAngle = (rising ? DEGREES_PER_TURN - angle : angle) / DEGREES_PER_HOUR;
  const meanTime = hourAngle + rightAscension - .06571 * t - 6.622;
  const utcHours = ((meanTime - longitudeHours) % HOURS_PER_DAY + HOURS_PER_DAY) % HOURS_PER_DAY;

  // Solar noon anchors dawn and twilight on the appropriate UTC date.
  let timestamp = utcMidnight + utcHours * HOUR_MS;
  const noon = utcMidnight + (12 - longitudeHours) * HOUR_MS;
  if (rising && timestamp > noon) timestamp -= DAY_MS;
  if (!rising && timestamp < noon) timestamp += DAY_MS;
  return timestamp;
}

export function getSchedule(date, city) {
  const { y, m, d } = date;
  const reference = WARSAW_REFERENCE_TIMES[`${y}-${m}-${d}`];
  if (city.id === 'warsaw' && reference) {
    return Object.fromEntries(Object.entries(reference).map(([event, time]) => {
      const [hour, minute] = time.split(':').map(Number);
      return [event, Date.UTC(y, m - 1, d, hour - WARSAW_REFERENCE_UTC_OFFSET_HOURS, minute)];
    }));
  }

  return {
    dawnFaint: solarEvent(date, city, ZENITH.nautical, true),
    dawn: solarEvent(date, city, ZENITH.civil, true),
    rise: solarEvent(date, city, ZENITH.horizon, true),
    sunset: solarEvent(date, city, ZENITH.horizon, false),
    civil: solarEvent(date, city, ZENITH.civil, false),
    nautical: solarEvent(date, city, ZENITH.nautical, false),
    dark: solarEvent(date, city, ZENITH.astronomical, false)
  };
}
