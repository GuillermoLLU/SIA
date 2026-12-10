import { ISSUE } from './constantes.js';

export const issue = (cambios) => ({ ...ISSUE, ...cambios });

export const varias = (cuantas) => Array.from({ length: cuantas }, (_, n) => issue({ id: `INC${n + 1}` }));

export const idsDe = (html) => [...html.matchAll(/data-id="([^"]*)"/g)].map((m) => m[1]);
