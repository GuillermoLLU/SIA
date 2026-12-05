import { norm } from './texto.js';
import { TRAS_EL_GUION } from './constantes.js';
import { PROBLEMS, TEMPLATE } from './constantes-problemas.js';

export const commonProblem = (summary, notes) => {
  const s = String(summary || ''), [, despues] = s.split(TRAS_EL_GUION);
  const text = norm(`${despues ?? s} ${String(notes || '').replace(TEMPLATE, ' ')}`).replace(/https?:\/\/\S+|\S+@\S+/g, ' ');
  const k = PROBLEMS.findIndex(([, re], j) => j > 0 && re.test(text));
  return Math.max(k, 0);
};
