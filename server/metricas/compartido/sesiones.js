import { GAP } from './constantes-sesiones.js';
import { turnsOf } from './ayudantes-sesiones.js';

export const sessionsOf = (minutes) => {
  const sorted = [...minutes].sort((a, b) => a - b), out = [];
  let start = null, end = null, actions = 0;
  const close = () => { if (actions) out.push([start, end, turnsOf((end - start) / 60, actions)]); };
  for (const t of sorted) {
    if (actions && t - end >= GAP) { close(); actions = 0; }
    if (!actions) start = t;
    end = t;
    actions++;
  }
  close();
  return out;
};
