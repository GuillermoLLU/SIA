import { key } from './texto.js';
import { COMPANY, INDRA, CLIENT, SYSTEM } from './constantes-empresas.js';

export const companyOf = (person, logins) => {
  if (!person || logins.some((l) => CLIENT.has(l))) return COMPANY.OUT;
  return logins.some((l) => INDRA.has(l)) ? COMPANY.INDRA : COMPANY.OTHER;
};

export const loginsOf = (resolvers) => {
  const byLogin = new Map();
  for (const [name, counts] of resolvers) {
    if (!name) continue;
    const first = key(name).split(' ')[0].slice(0, 5);
    const total = [...counts.values()].reduce((a, b) => a + b, 0);
    const cands = [...counts].filter(([l]) => !SYSTEM.has(l) && !l.startsWith('ITX')).sort((a, b) => b[1] - a[1]);
    const pick = cands.find(([l]) => key(l).startsWith(first)) || (cands[0]?.[1] >= 5 && cands[0][1] >= 0.6 * total ? cands[0] : null);
    if (pick && !byLogin.has(pick[0])) byLogin.set(pick[0], name);
  }
  return byLogin;
};
