import { norm } from './texto.js';
import { REASON, RULES, INTERNAL, BOTS } from './constantes-motivo-de-pendiente.js';

export const reasonOf = (text) => {
  const t = norm(text);
  return RULES.find(([, re]) => re.test(t))?.[0] || (/[?¿]/.test(t) ? REASON.INFO : REASON.OTHER);
};

export const isPublicNote = (who, text) => !BOTS.has(who) && !INTERNAL.test(text || '') && !!(text || '').trim();
