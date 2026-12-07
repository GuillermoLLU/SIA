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
// - Relacionar junta en una sola familia la issue y las elegidas, cada una con
//   la suya (si ya es hija de otra, cuenta su padre). La padre es siempre la
//   primera que nació; las demás pasan a ser sus hijas. Remedy no deja que una
//   padre con hijas sea hija de otra: si haría falta, no se relaciona nada.
// - Relacionar deja en la issue la nota [RECURRENCIA]; sin recurrencia, la nota lo dice.
import { brief } from './desk.js';

const OPEN = new Set(['ASSIGNED', 'IN_PROGRESS', 'PENDING']);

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
const sameOrigin = (issue) => (x) => x.id !== issue.id && OPEN.has(x.status) && !!x.sisu === !!issue.sisu;

// Los centros (con su nombre) y los módulos por los que se puede filtrar: los de las abiertas del
// mismo origen y los de la propia issue, sin repetir y por orden (los centros, por nombre)
export const searchOptions = (issue, issues, names = centerNames(issues)) => {
  const mates = [issue, ...issues.filter(sameOrigin(issue))];
  const centers = [...new Set(mates.map((x) => x.center).filter(Boolean))].map((code) => ({ code, name: names.get(code) || code }));
  return {
    center: centers.sort((a, b) => a.name.localeCompare(b.name)),
    module: [...new Set(mates.map(moduleOf).filter(Boolean))].sort((a, b) => a.localeCompare(b)),
  };
};

// Las abiertas del mismo origen que cumplen los filtros (por defecto, los del método) y tienen las
// palabras clave, de la más antigua a la más nueva. Sin ningún filtro, todas las del mismo origen.
export const candidatesOf = (issue, issues, filters = methodFilters(issue)) => issues
  .filter((x) => sameOrigin(issue)(x) && (!filters.center || x.center === filters.center) && (!filters.module || moduleOf(x) === filters.module)
    && (!filters.q || matchesWords(x, filters.q)))
  .sort((a, b) => String(a.reported).localeCompare(String(b.reported)));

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

// La nota de sin recurrencia (por los filtros del método; el centro, con su nombre)
export const noRecurrenceNote = (issue, names = new Map()) => {
  const { center, module } = methodFilters(issue);
  const where = issue.sisu ? `en el módulo ${module} (SISU)` : `en el centro ${names.get(center) || center}${names.get(center) ? ` (${center})` : ''}`;
  return `Sin recurrencia: no hay otras incidencias abiertas del mismo problema ${where}.`;
};

// La pestaña Recurrencia → { filters, method, options, centerName, parent, children, candidates, note }:
// filters, lo buscado (o los del método); method, los del método; options, por qué se puede filtrar;
// centerName, el nombre de su centro; candidates, en breve, con el nombre de su centro, su módulo y su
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
    candidates: candidatesOf(issue, issues, filters).map((c) => ({
      ...brief(c), centerName: names.get(c.center) || '', module: moduleOf(c),
      parent: c.parent || null, children: c.children || [], root: rootOf(c), inFamily: rootOf(c) === rootOf(issue),
    })),
    note: noRecurrenceNote(issue, names),
  };
};
