// Los antecedentes de una issue (dominio puro), el paso del método que va
// después de la recurrencia: las incidencias pasadas, resueltas o cerradas, del
// mismo problema. Dejan la nota [ANTECEDENTES].
// - Si el grupo de la issue en Remedy (su padre y sus hijas) tiene resueltas o
//   cerradas, esos son sus antecedentes: se registran tal cual.
// - Si no, se buscan como la recurrencia (recurrence.js: mismos filtros, detalle,
//   varias a la vez, relacionar con confirmación en un grupo nuevo o uniéndose),
//   pero solo entre las resueltas y cerradas de un periodo: la última semana, el
//   último mes o los últimos 3 meses, como mucho. Relacionarlas las mete en el
//   grupo: la próxima vez, serán los antecedentes del grupo.
// - Sin antecedentes, la nota lo dice, con el periodo buscado.
import { methodFilters, searchOptions, candidatesOf, cardOf, whereText } from './recurrence.js';

export const DONE = new Set(['RESOLVED', 'CLOSED']);
// los periodos que se pueden buscar, en días; el último, el máximo y el de por defecto
export const PERIODS = [7, 30, 90];
export const periodOf = (days) => (PERIODS.includes(Number(days)) ? Number(days) : PERIODS.at(-1));
const PERIOD_TEXT = { 7: 'en la última semana', 30: 'en el último mes', 90: 'en los últimos 3 meses' };

// «INC… (resuelta el 03/11/2026)»
const day = (minute) => (minute ? `${minute.slice(8, 10)}/${minute.slice(5, 7)}/${minute.slice(0, 4)}` : '');
const doneText = (i) => `${i.id} (${i.status === 'CLOSED' ? 'cerrada' : 'resuelta'}${i.resolved ? ` el ${day(i.resolved)}` : ''})`;

// La búsqueda en las resueltas y cerradas del periodo (pool, de Remedy) → { filters, method, days, periods,
// options, candidates }, como la de recurrencia; las candidatas, de la que se resolvió más tarde a la primera
export const backgroundOf = (issue, pool, filters, days, names) => ({
  filters,
  method: methodFilters(issue),
  days,
  periods: PERIODS,
  options: searchOptions(issue, pool, names, DONE),
  candidates: candidatesOf(issue, pool, filters, DONE)
    .sort((a, b) => String(b.resolved).localeCompare(String(a.resolved)))
    .map(cardOf(issue, names)),
});

// Los antecedentes que ya tiene su grupo: las del grupo resueltas o cerradas (sin la propia issue)
export const groupBackground = (group, issueId) => (group ? [group.parent, ...group.children] : [])
  .filter((n) => !n.missing && n.id !== issueId && DONE.has(n.status));

// Las notas [ANTECEDENTES]: los del grupo, los relacionados ahora y que no los hay
export const groupBackgroundNote = (parent, found) => `Antecedentes del grupo de ${parent}: ${found.map(doneText).join(', ')}.`;
export const relatedBackgroundNote = (targets, plan) => `Antecedentes: ${targets.map(doneText).join(', ')}. ${plan.kind === 'join'
  ? `Relacionados en Remedy con el grupo de ${plan.parent}` : `Relacionados en Remedy en un grupo nuevo, con ${plan.parent} de padre`}.`;
export const noBackgroundNote = (issue, days, names) => `Sin antecedentes: no hay incidencias resueltas o cerradas del mismo problema ${whereText(issue, names)} ${PERIOD_TEXT[periodOf(days)]}.`;
