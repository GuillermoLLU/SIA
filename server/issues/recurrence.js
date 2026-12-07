// La recurrencia de una issue (dominio puro), como la pide el método del equipo
// (conocimiento: «Método de resolución de soporte ECOM» y las decisiones del
// flujo del 20/11/2026):
// - Las candidatas son las incidencias abiertas del mismo problema: en SGA, del
//   mismo centro; en SISU, del mismo módulo. Las decide el técnico: SIA las enseña.
// - La padre es siempre la primera que nació: si la elegida ya es hija de otra,
//   la nueva se enlaza a esa misma padre, no a la elegida. Por eso una más nueva
//   que esta, sin padre, no puede ser su padre (sería al revés).
// - Enlazar es relacionar en Remedy la issue como hija de la padre y dejar la
//   nota [RECURRENCIA]; sin recurrencia, la nota lo dice.
import { brief } from './desk.js';

const OPEN = new Set(['ASSIGNED', 'IN_PROGRESS', 'PENDING']);

// El módulo de una issue: el nivel 3 de su categorización de producto (el sistema)
export const moduleOf = (i) => i.categorization?.product?.[2] || String(i.category || '').split('›')[2]?.trim() || '';
// Por qué se buscan: { by: 'center' | 'module', value }
export const recurrenceRule = (i) => (i.sisu ? { by: 'module', value: moduleOf(i) } : { by: 'center', value: i.center || '' });

// Las abiertas del mismo problema, de la más antigua a la más nueva
export const candidatesOf = (issue, issues) => {
  const { by, value } = recurrenceRule(issue);
  if (!value) return [];
  return issues
    .filter((x) => x.id !== issue.id && OPEN.has(x.status) && !!x.sisu === !!issue.sisu && (by === 'module' ? moduleOf(x) === value : x.center === value))
    .sort((a, b) => String(a.reported).localeCompare(String(b.reported)));
};

// La padre de una familia: la de la elegida, o ella misma
export const rootOf = (target) => target.parent || target.id;

// Por qué no se puede enlazar issue con target, o null
export const linkProblem = (issue, target) => {
  if (!target) return 'Esa incidencia ya no está en la foto.';
  if (target.id === issue.id) return 'Una incidencia no es recurrencia de sí misma.';
  if (issue.parent) return `Ya es recurrencia de ${issue.parent}.`;
  if (issue.children?.length) return `Es la padre de ${issue.children.join(', ')}: no puede ser hija de otra.`;
  if (rootOf(target) === issue.id) return `${target.id} ya es recurrencia de esta.`;
  if (!target.parent && String(target.reported) > String(issue.reported)) return `${target.id} es más nueva: la padre es siempre la primera que nació.`;
  return null;
};

// La nota [RECURRENCIA] al enlazar, y la de sin recurrencia
export const linkedNote = (target) => {
  const root = rootOf(target);
  return `Recurrencia de ${root}${root !== target.id ? `, la padre de ${target.id}` : ''}.`;
};
export const noRecurrenceNote = (issue) => {
  const { by, value } = recurrenceRule(issue);
  return `Sin recurrencia: no hay otras incidencias abiertas del mismo problema ${by === 'module' ? `en el módulo ${value} (SISU)` : `en el centro ${value}`}.`;
};

// La pestaña Recurrencia → { by, value, parent, children, candidates, note }: candidates, en breve,
// con su familia y si se puede enlazar con ella (o por qué no); note, la de sin recurrencia
export const recurrenceOf = (issue, issues) => ({
  ...recurrenceRule(issue),
  parent: issue.parent || null,
  children: issue.children || [],
  candidates: candidatesOf(issue, issues).map((c) => ({
    ...brief(c), parent: c.parent || null, children: c.children || [], root: rootOf(c), blocked: linkProblem(issue, c),
  })),
  note: noRecurrenceNote(issue),
});
