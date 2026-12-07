// La recurrencia de una issue (dominio puro), como la pide el método del equipo
// (conocimiento: «Método de resolución de soporte ECOM» y las decisiones del
// flujo del 20/11/2026):
// - Las candidatas son las incidencias abiertas del mismo problema y del mismo
//   origen: por defecto, como dice el método, en SGA las del mismo centro y en SISU
//   las del mismo módulo. El técnico puede buscar por el otro criterio o por otro
//   centro o módulo; las decide él: SIA las enseña.
// - La padre es siempre la primera que nació: si la elegida ya es hija de otra,
//   la nueva se enlaza a esa misma padre, no a la elegida. Por eso una más nueva
//   que esta, sin padre, no puede ser su padre (sería al revés).
// - Enlazar es relacionar en Remedy la issue como hija de la padre y dejar la
//   nota [RECURRENCIA]; sin recurrencia, la nota lo dice.
import { brief } from './desk.js';

const OPEN = new Set(['ASSIGNED', 'IN_PROGRESS', 'PENDING']);

// El módulo de una issue: el nivel 3 de su categorización de producto (el sistema)
export const moduleOf = (i) => i.categorization?.product?.[2] || String(i.category || '').split('›')[2]?.trim() || '';
const valueOf = (i, by) => (by === 'module' ? moduleOf(i) : i.center || '');
// El criterio del método, por defecto: { by: 'center' | 'module', value }
export const recurrenceRule = (i) => { const by = i.sisu ? 'module' : 'center'; return { by, value: valueOf(i, by) }; };
// Lo que pide la persona (?by=&value=) → el criterio; sin valor, el de la propia issue; sin
// criterio válido, el del método
export const searchRule = (issue, { by, value } = {}) => {
  if (by !== 'center' && by !== 'module') return recurrenceRule(issue);
  return { by, value: String(value ?? '').trim() || valueOf(issue, by) };
};
const sameOrigin = (issue) => (x) => x.id !== issue.id && OPEN.has(x.status) && !!x.sisu === !!issue.sisu;

// Los centros y los módulos por los que se puede buscar: los de las abiertas del mismo origen y
// los de la propia issue, sin repetir y por orden
export const searchOptions = (issue, issues) => {
  const mates = [issue, ...issues.filter(sameOrigin(issue))];
  const list = (by) => [...new Set(mates.map((x) => valueOf(x, by)).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  return { center: list('center'), module: list('module') };
};

// Las abiertas del mismo problema (por rule, o por el criterio del método), de la más antigua a la más nueva
export const candidatesOf = (issue, issues, rule = recurrenceRule(issue)) => {
  const { by, value } = rule;
  if (!value) return [];
  return issues
    .filter((x) => sameOrigin(issue)(x) && valueOf(x, by) === value)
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

// La pestaña Recurrencia → { by, value, method, options, parent, children, candidates, note }: by y value,
// lo buscado (rule, o el criterio del método); method, el criterio del método; options, por qué se puede
// buscar; candidates, en breve, con su familia y si se puede enlazar con ella (o por qué no); note, la
// de sin recurrencia (por el criterio del método)
export const recurrenceOf = (issue, issues, rule = recurrenceRule(issue)) => ({
  ...rule,
  method: recurrenceRule(issue),
  options: searchOptions(issue, issues),
  parent: issue.parent || null,
  children: issue.children || [],
  candidates: candidatesOf(issue, issues, rule).map((c) => ({
    ...brief(c), parent: c.parent || null, children: c.children || [], root: rootOf(c), blocked: linkProblem(issue, c),
  })),
  note: noRecurrenceNote(issue),
});
