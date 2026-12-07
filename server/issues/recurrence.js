// La recurrencia de una issue (dominio puro), como la pide el método del equipo
// (conocimiento: «Método de resolución de soporte ECOM» y las decisiones del
// flujo del 20/11/2026):
// - Las candidatas son las incidencias abiertas del mismo problema y del mismo
//   origen: por defecto, como dice el método, en SGA las del mismo centro y en SISU
//   las del mismo módulo. El técnico puede buscar por el otro criterio o por otro
//   centro o módulo; las decide él: SIA las enseña.
// - Relacionar junta en una sola familia la issue y las elegidas, cada una con
//   la suya (si ya es hija de otra, cuenta su padre). La padre es siempre la
//   primera que nació; las demás pasan a ser sus hijas. Remedy no deja que una
//   padre con hijas sea hija de otra: si haría falta, no se relaciona nada.
// - Relacionar deja en la issue la nota [RECURRENCIA]; sin recurrencia, la nota lo dice.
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

// Relacionar issue con targets (de la foto) → { parent, links: [[hija, padre]], note } o { problem }.
// Las familias que se juntan son las de cada una (su padre, si es hija); la padre de todas, la
// que nació primero (una padre que no está en la foto cuenta como la más antigua). Cada otra
// padre pasa a hija suya, salvo que tenga hijas: eso Remedy no lo deja.
export const relationPlan = (issue, targets, issues) => {
  const byId = new Map(issues.map((i) => [i.id, i]));
  const roots = [...new Set([issue, ...targets].map(rootOf))].map((id) => byId.get(id) || { id, reported: '', children: [] });
  if (roots.length < 2) return { problem: `Ya están relacionadas: son todas de la familia de ${roots[0].id}.` };
  const [parent, ...others] = [...roots].sort((a, b) => String(a.reported).localeCompare(String(b.reported)));
  const stuck = others.filter((r) => r.children?.length);
  if (stuck.length) {
    return { problem: stuck.map((r) => `${r.id} es la padre de ${r.children.join(', ')} y ${parent.id} nació antes: Remedy no deja que una padre sea hija de otra.`).join(' ') };
  }
  const links = others.map((r) => [r.id, parent.id]);
  const named = targets.map((t) => t.id).join(', ');
  return { parent: parent.id, links, note: `Relacionada en Remedy con ${named}. La padre es ${parent.id === issue.id ? 'esta, la primera que nació' : parent.id}.` };
};

// La nota de sin recurrencia (por el criterio del método)
export const noRecurrenceNote = (issue) => {
  const { by, value } = recurrenceRule(issue);
  return `Sin recurrencia: no hay otras incidencias abiertas del mismo problema ${by === 'module' ? `en el módulo ${value} (SISU)` : `en el centro ${value}`}.`;
};

// La pestaña Recurrencia → { by, value, method, options, parent, children, candidates, note }: by y value,
// lo buscado (rule, o el criterio del método); method, el criterio del método; options, por qué se puede
// buscar; candidates, en breve, con su familia (inFamily: ya es de la misma que esta); note, la de sin
// recurrencia (por el criterio del método)
export const recurrenceOf = (issue, issues, rule = recurrenceRule(issue)) => ({
  ...rule,
  method: recurrenceRule(issue),
  options: searchOptions(issue, issues),
  parent: issue.parent || null,
  children: issue.children || [],
  candidates: candidatesOf(issue, issues, rule).map((c) => ({
    ...brief(c), parent: c.parent || null, children: c.children || [], root: rootOf(c), inFamily: rootOf(c) === rootOf(issue),
  })),
  note: noRecurrenceNote(issue),
});
