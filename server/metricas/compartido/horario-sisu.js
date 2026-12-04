import { WORK_DAYS, WORK_FROM, WORK_TO, DAY } from './constantes-horario-sisu.js';

export const workMinutes = (from, to, dow0) => {
  let sum = 0;
  for (let d = Math.floor(from / DAY), end = Math.floor(to / DAY); d <= end; d++) {
    if (!WORK_DAYS.includes((((dow0 + d) % 7) + 7) % 7)) continue;
    sum += Math.max(Math.min(to, d * DAY + WORK_TO) - Math.max(from, d * DAY + WORK_FROM), 0);
  }
  return sum;
};
