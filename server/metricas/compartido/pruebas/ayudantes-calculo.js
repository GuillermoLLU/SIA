import assert from 'node:assert/strict';
import { minutesSince } from '../issue-de-remedy.js';
import { commonProblem } from '../problemas.js';
import { PROBLEM_NAMES } from '../constantes-problemas.js';
import { readTitle } from '../temas.js';
import { THEME_NAMES } from '../constantes-temas.js';
import { COLUMNAS_OBLIGATORIAS } from '../constantes.js';
import { BASE } from './constantes-calculo.js';

export const is = (summary, notes, name) => assert.equal(PROBLEM_NAMES[commonProblem(summary, notes)], name, `${summary} · ${notes}`);

export const counts = (o) => new Map(Object.entries(o));

export const issue = (o) => ({ reported: 1000, resolved: -1, open: true, escalated: true, ...o });

export const at = (s) => minutesSince(BASE, s);

export const audit = (...e) => e.map(([t, who, text]) => `2026-01-01 ${t}:00.000 - ${who} - ${text}`).join(' | ');

export const themes = (problem) => readTitle(`100001 High X - ${problem}`).themes;

export const has = (mask, name) => !!(mask & (1 << THEME_NAMES.indexOf(name)));

export const filaDelInforme = (o = {}) => ({ ...Object.fromEntries(COLUMNAS_OBLIGATORIAS.map((c) => [c, ''])),
  INCIDENTNUMBER: 'INC000000000001', ASSIGNEDGROUP: 'AYS SOPORTE', ASSIGNEE: 'ANA LOPEZ', STATUS: 'CLOSED', PRIORITY: 'HIGH',
  REPORTEDDATE: '2026-03-01 10:00:00', RESOLUTION: 'Hecho', ...o });

export const ticket = (o) => ({ found: 1, created: '2026-03-01 11:00:00', resolved: '', status: 'Open', moves: null, hops: null, ...o });

export const filaGuardada = (o = {}) => ({ INCIDENTNUMBER: 'INC1', STATUS: 'ASSIGNED', LASTMODIFIEDDATE: '2026-03-01 10:00:00', ...o });
