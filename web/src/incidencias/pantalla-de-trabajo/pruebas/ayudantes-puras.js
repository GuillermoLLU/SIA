import { ISSUE, PARTES } from './constantes.js';

export const issue = (cambios) => ({ ...ISSUE, ...cambios });

export const partes = (cambios) => ({ ...PARTES, ...cambios });

export const pestanasDe = (html) => [...html.matchAll(/<button role="tab" data-wtab="([a-z]+)" aria-selected="(true|false)">(.*?)<\/button>/g)].map((m) => m.slice(1).join(' '));
