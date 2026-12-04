import { norm } from './texto.js';
import { TRAS_EL_GUION } from './constantes.js';
import { THEMES, HEAD } from './constantes-temas.js';
import { themesOf } from './ayudantes-temas.js';

export const readTitle = (summary) => {
  const s = summary.trim(), rest = s.replace(HEAD, ''), auto = THEMES[0][1].test(norm(s));
  let d = '';
  if (auto) d = rest.replace(/^.*?:\s*/, '');
  else { const [, despues] = rest.split(TRAS_EL_GUION); if (despues !== undefined) d = despues; else if (!HEAD.test(s)) d = rest; }
  const problem = norm(d).replace(/\d+/g, '#').replace(/[.\s]+$/, '');
  return { problem, themes: auto ? 1 : themesOf(problem) };
};

export const problemKey = (problem) => problem.replace(/\[[^\]]*\]/g, ' ').replace(/[^\p{L}\p{N}#]+/gu, ' ').trim()
  .split(' ').map((w) => (w.length > 3 && /[aeiou]s$/.test(w) ? w.slice(0, -1) : w)).join(' ');
