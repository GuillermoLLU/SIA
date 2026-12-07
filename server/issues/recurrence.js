// La recurrencia de una issue (dominio puro), como la pide el método del equipo
// (conocimiento: «Método de resolución de soporte ECOM» y las decisiones del
// flujo del 20/11/2026):
// - Las candidatas son las incidencias abiertas del mismo problema y del mismo
//   origen, filtradas por centro y por módulo (vacío: todos). Por defecto, como
//   dice el método: en SGA, su centro y cualquier módulo; en SISU, su módulo y
//   cualquier centro. El técnico cambia los filtros y puede buscar por palabras
//   clave (en el número, el resumen y lo que dice el centro; todas, sin distinguir
//   mayúsculas ni tildes); las decide él: SIA las enseña.
// - El centro se nombra por su almacén: el nivel 1 de la categorización de
//   producto, sin «AYS » (como en el escalado: «[CD] nivel 1 sin AYS»).
// - Relacionar: primero se miran en Remedy las relaciones de la issue y de las
//   elegidas. Si ninguna tiene, es un grupo nuevo: la padre, por defecto, la de
//   mayor prioridad y, de esas, la más antigua (el técnico puede elegir otra), y
//   las demás, sus hijas. Si alguna ya es de un grupo, las demás se unen a él, con
//   su padre. De dos grupos distintos no se puede: Remedy no deja que una padre
//   sea hija de otra. Lo confirma el técnico antes de escribir nada.
// - Relacionar deja en la issue la nota [RECURRENCIA]; sin recurrencia, la nota lo dice.
import { brief } from './desk.js';

export const OPEN = new Set(['ASSIGNED', 'IN_PROGRESS', 'PENDING']);

// El módulo de una issue: el nivel 3 de su categorización de producto (el sistema)
export const moduleOf = (i) => i.categorization?.product?.[2] || String(i.category || '').split('›')[2]?.trim() || '';
// El nombre del almacén de una issue: su nivel 1 de producto, sin «AYS »
const warehouseOf = (i) => String(i.categorization?.product?.[0] || String(i.category || '').split('›')[0] || '').trim().replace(/^AYS\s+/i, '');
// El nombre de cada centro: el almacén que más llevan sus incidencias → Map código → nombre
export const centerNames = (issues) => {
  const seen = new Map();   // código → Map nombre → veces
  for (const i of issues) {
    const name = warehouseOf(i);
    if (!i.center || !name) continue;
    const counts = seen.get(i.center) || new Map();
    counts.set(name, (counts.get(name) || 0) + 1);
    seen.set(i.center, counts);
  }
  return new Map([...seen].map(([code, counts]) => [code, [...counts].sort((a, b) => b[1] - a[1])[0][0]]));
};

// Los filtros del método, por defecto: { center, module, q } ('' = todos; q, sin palabras clave)
export const methodFilters = (i) => (i.sisu ? { center: '', module: moduleOf(i), q: '' } : { center: i.center || '', module: '', q: '' });
// Lo que pide la persona (?center=&module=&q=) → los filtros; sin centro ni módulo, los del método
// (con sus palabras clave, si las hay)
export const searchFilters = (issue, { center, module, q } = {}) => ({
  ...(center == null && module == null ? methodFilters(issue) : { center: String(center ?? '').trim(), module: String(module ?? '').trim() }),
  q: String(q ?? '').trim().slice(0, 100),
});

// Sin tildes ni mayúsculas, para comparar palabras
const plain = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
// ¿Tiene todas las palabras de q en su número, su resumen o lo que dice el centro?
export const matchesWords = (x, q) => {
  const words = plain(q).split(/\s+/).filter(Boolean);
  const text = plain([x.id, x.summary, x.text, x.notes].join(' '));
  return words.every((w) => text.includes(w));
};
// las del mismo origen en esos estados (las abiertas, para la recurrencia; las resueltas y cerradas, para los antecedentes)
const sameOrigin = (issue, states = OPEN) => (x) => x.id !== issue.id && states.has(x.status) && !!x.sisu === !!issue.sisu;

// Los centros (con su nombre) y los módulos por los que se puede filtrar: los de las del mismo origen en
// esos estados y los de la propia issue, sin repetir y por orden (los centros, por nombre)
export const searchOptions = (issue, issues, names = centerNames(issues), states = OPEN) => {
  const mates = [issue, ...issues.filter(sameOrigin(issue, states))];
  const centers = [...new Set(mates.map((x) => x.center).filter(Boolean))].map((code) => ({ code, name: names.get(code) || code }));
  return {
    center: centers.sort((a, b) => a.name.localeCompare(b.name)),
    module: [...new Set(mates.map(moduleOf).filter(Boolean))].sort((a, b) => a.localeCompare(b)),
  };
};

// Las del mismo origen en esos estados (por defecto, las abiertas) que cumplen los filtros (por defecto,
// los del método) y tienen las palabras clave, de la más antigua a la más nueva. Sin ningún filtro, todas.
export const candidatesOf = (issue, issues, filters = methodFilters(issue), states = OPEN) => issues
  .filter((x) => sameOrigin(issue, states)(x) && (!filters.center || x.center === filters.center) && (!filters.module || moduleOf(x) === filters.module)
    && (!filters.q || matchesWords(x, filters.q)))
  .sort((a, b) => String(a.reported).localeCompare(String(b.reported)));

// La padre de una familia: la de la elegida, o ella misma
export const rootOf = (target) => target.parent || target.id;

// La prioridad de mayor a menor: de ella sale la padre de un grupo nuevo
const RANK = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };
const rank = (i) => RANK[i.priority] ?? 4;
// La padre por defecto de un grupo nuevo: la de mayor prioridad y, de esas, la más antigua
export const defaultParent = (members) => [...members]
  .sort((a, b) => rank(a) - rank(b) || String(a.reported).localeCompare(String(b.reported)) || a.id.localeCompare(b.id))[0];

// Relacionar issue con targets (de la foto), con las relaciones que tienen en Remedy ahora
// (relations: Map id → { parent, children }), y la padre que elija el técnico (chosen) →
// { kind: 'new' | 'join', parent, defaultParent, links: [[hija, padre]], note } o { problem }.
export const groupPlan = (issue, targets, relations, { chosen = '' } = {}) => {
  const members = [issue, ...targets];
  const rel = (id) => relations.get(id) || { parent: '', children: [] };
  // el grupo de cada una en Remedy: la padre de la que es hija, ella misma si tiene hijas, o ninguno
  const groupOf = (id) => rel(id).parent || (rel(id).children.length ? id : null);
  const groups = [...new Set(members.map((m) => groupOf(m.id)).filter(Boolean))];
  const others = (parent) => members.filter((m) => m.id !== parent && !groupOf(m.id));
  if (groups.length > 1) {
    return { problem: `Son de grupos distintos (los de ${groups.join(' y ')}): Remedy no deja que una padre sea hija de otra. Relaciona con un solo grupo.` };
  }
  if (groups.length === 1) {
    const [parent] = groups;
    if (chosen && chosen !== parent) return { problem: `El grupo ya tiene padre: ${parent}.` };
    const joining = others(parent);
    if (!joining.length) return { problem: `Ya son todas del grupo de ${parent}.` };
    const also = joining.filter((m) => m.id !== issue.id).map((m) => m.id);
    return {
      kind: 'join', parent, defaultParent: parent, links: joining.map((m) => [m.id, parent]),
      note: `Recurrencia: ${joining.some((m) => m.id === issue.id) ? 'se une' : 'se le unen'} al grupo de ${parent}${also.length ? ` (${also.join(', ')})` : ''}.`,
    };
  }
  const byDefault = defaultParent(members).id;
  if (chosen && !members.some((m) => m.id === chosen)) return { problem: `${chosen} no es de este grupo.` };
  const parent = chosen || byDefault;
  const rest = members.filter((m) => m.id !== parent).map((m) => m.id);
  return {
    kind: 'new', parent, defaultParent: byDefault, links: rest.map((id) => [id, parent]),
    note: `Recurrencia: grupo nuevo de ${members.length} incidencias. La padre es ${parent}${parent === issue.id ? ' (esta)' : ''}; sus hijas, ${rest.join(', ')}.`,
  };
};

// Dónde se ha buscado, por los filtros del método: «en el centro BR-SAO PAULO (100297)», «en el módulo EPAC (SISU)»
export const whereText = (issue, names = new Map()) => {
  const { center, module } = methodFilters(issue);
  return issue.sisu ? `en el módulo ${module} (SISU)` : `en el centro ${names.get(center) || center}${names.get(center) ? ` (${center})` : ''}`;
};
// La nota de sin recurrencia (por los filtros del método; el centro, con su nombre)
export const noRecurrenceNote = (issue, names = new Map()) => `Sin recurrencia: no hay otras incidencias abiertas del mismo problema ${whereText(issue, names)}.`;

// El grupo de la issue en Remedy, para dibujarlo: su padre y las hijas de esa padre (las que dice la
// padre y las de la foto que la tienen de padre), cada una en breve con el nombre de su centro y su módulo.
// Una que no está en la foto va solo con su número (missing). Sin grupo, null.
export const groupOf = (issue, issues, names = centerNames(issues)) => {
  const root = issue.parent || (issue.children?.length ? issue.id : '');
  if (!root) return null;
  const byId = new Map(issues.map((i) => [i.id, i]));
  const node = (id) => {
    const i = id === issue.id ? issue : byId.get(id);
    return i ? { ...brief(i), centerName: names.get(i.center) || '', module: moduleOf(i) } : { id, missing: true };
  };
  const rootIssue = root === issue.id ? issue : byId.get(root);
  const children = [...new Set([...(rootIssue?.children || []), ...issues.filter((i) => i.parent === root).map((i) => i.id), ...(issue.parent === root ? [issue.id] : [])])];
  return { parent: node(root), children: children.map(node) };
};

// Una incidencia de una búsqueda (de recurrencia o de antecedentes), en breve, con el nombre de su centro,
// su módulo y su familia (inFamily: ya es de la misma que issue)
export const cardOf = (issue, names) => (c) => ({
  ...brief(c), centerName: names.get(c.center) || '', module: moduleOf(c),
  parent: c.parent || null, children: c.children || [], root: rootOf(c), inFamily: rootOf(c) === rootOf(issue),
});

// La pestaña Recurrencia → { filters, method, options, centerName, parent, children, group, candidates, note }:
// filters, lo buscado (o los del método); method, los del método; options, por qué se puede filtrar;
// centerName, el nombre de su centro; group, su grupo para el grafo (groupOf); candidates, en breve, con el nombre de su centro, su módulo y su
// familia (inFamily: ya es de la misma que esta); note, la de sin recurrencia (por los del método)
export const recurrenceOf = (issue, issues, filters = methodFilters(issue)) => {
  const names = centerNames(issues);
  return {
    filters,
    method: methodFilters(issue),
    options: searchOptions(issue, issues, names),
    centerName: names.get(issue.center) || '',
    parent: issue.parent || null,
    children: issue.children || [],
    group: groupOf(issue, issues, names),
    candidates: candidatesOf(issue, issues, filters).map(cardOf(issue, names)),
    note: noRecurrenceNote(issue, names),
  };
};
