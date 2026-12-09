import { breve } from './breve.js';
import { ABIERTAS } from './constantes.js';
import { MAX_PALABRAS, PERIODOS, RANGO, SIN_RANGO } from './constantes-relaciones.js';
import { ultimaDeCada } from './notas-del-metodo.js';

// La recurrencia y los antecedentes de una issue, como los pide el método del equipo (conocimiento: «Método de
// resolución de soporte ECOM» y las decisiones del flujo del 20/11/2026). Las candidatas son del mismo origen y se
// filtran por centro, por módulo y por palabras clave; por defecto, como dice el método: en SGA, su centro; en SISU, su
// módulo. Las decide el técnico: SIA las enseña.

// un nivel de su categorización de producto; de una foto de antes, el de su categoría
const nivel = (i, n) => i.categorization?.product[n] || i.category.split('›')[n]?.trim() || '';
// las de una foto de antes no traen su recurrencia
export const hijasDe = (i) => i.children ?? [];

// el módulo: su nivel 3 de producto (el sistema)
const moduloDe = (i) => nivel(i, 2);
// el almacén: su nivel 1 de producto, sin «AYS » (como en el escalado)
const almacenDe = (i) => nivel(i, 0).replace(/^AYS\s+/i, '');

// El nombre de cada centro: el almacén que más llevan sus incidencias → Map código → nombre
export const nombresDeCentros = (issues) => {
  const vistos = new Map();
  for (const i of issues) {
    const nombre = almacenDe(i);
    if (!i.center || !nombre) continue;
    const veces = vistos.get(i.center) ?? new Map();
    veces.set(nombre, (veces.get(nombre) ?? 0) + 1);
    vistos.set(i.center, veces);
  }
  return new Map([...vistos].map(([codigo, veces]) => [codigo, [...veces].sort((a, b) => b[1] - a[1])[0][0]]));
};

// Los filtros del método → { center, module, q } ('' = todos): en SGA, su centro; en SISU, su módulo
export const filtrosDelMetodo = (i) => (i.sisu ? { center: '', module: moduloDe(i), q: '' } : { center: i.center, module: '', q: '' });
// Lo pedido (?center=&module=&q=) → los filtros; sin centro ni módulo, los del método, con las palabras clave pedidas
export const filtrosDeBusqueda = (issue, consulta) => {
  const [center, module, q] = ['center', 'module', 'q'].map((clave) => consulta.get(clave));
  const donde = center === null && module === null ? filtrosDelMetodo(issue) : { center: (center ?? '').trim(), module: (module ?? '').trim() };
  return { ...donde, q: (q ?? '').trim().slice(0, MAX_PALABRAS) };
};

// sin tildes ni mayúsculas, para comparar palabras
const llano = (texto) => texto.normalize('NFD').replaceAll(/[̀-ͯ]/g, '').toLowerCase();
// si tiene todas las palabras en su número, su resumen o lo que dice el centro
const tieneLasPalabras = (x, q) => {
  const texto = llano([x.id, x.summary, x.text, x.notes].join(' '));
  return llano(q).split(/\s+/).filter(Boolean).every((palabra) => texto.includes(palabra));
};

// otra del mismo origen en esos estados (las abiertas, para la recurrencia; las resueltas o cerradas, los antecedentes)
const delMismoOrigen = (issue, estados) => (x) => x.id !== issue.id && estados.has(x.status) && x.sisu === issue.sisu;

// Por qué se puede filtrar: los centros (con su nombre, por nombre) y los módulos de las del mismo origen en esos
// estados y de la propia issue
export const opcionesDeBusqueda = (issue, issues, nombres, estados) => {
  const companeras = [issue, ...issues.filter(delMismoOrigen(issue, estados))];
  const centros = [...new Set(companeras.map((x) => x.center).filter(Boolean))].map((code) => ({ code, name: nombres.get(code) || code }));
  return {
    center: centros.sort((a, b) => a.name.localeCompare(b.name)),
    module: [...new Set(companeras.map(moduloDe).filter(Boolean))].sort((a, b) => a.localeCompare(b)),
  };
};

// Las del mismo origen en esos estados que cumplen los filtros, de la más antigua a la más nueva
export const candidatasDe = (issue, issues, filtros, estados) => issues
  .filter((x) => delMismoOrigen(issue, estados)(x) && (!filtros.center || x.center === filtros.center)
    && (!filtros.module || moduloDe(x) === filtros.module) && tieneLasPalabras(x, filtros.q))
  .sort((a, b) => a.reported.localeCompare(b.reported));

// la padre de su familia: la suya, o ella misma
const raizDe = (x) => x.parent || x.id;

// Una incidencia de una búsqueda, en breve, con el nombre de su centro, su módulo y su familia (inFamily: ya es de la
// misma que la issue)
export const tarjetaDe = (issue, nombres) => (c) => ({
  ...breve(c), centerName: nombres.get(c.center) || '', module: moduloDe(c),
  parent: c.parent || null, children: hijasDe(c), root: raizDe(c), inFamily: raizDe(c) === raizDe(issue),
});

// La padre por defecto de un grupo nuevo: la de mayor prioridad y, de esas, la más antigua
const rango = (i) => RANGO[i.priority] ?? SIN_RANGO;
const padrePorDefecto = (miembros) => [...miembros]
  .sort((a, b) => rango(a) - rango(b) || a.reported.localeCompare(b.reported) || a.id.localeCompare(b.id))[0];

// Relacionar la issue con las elegidas, con las relaciones que tienen en Remedy ahora (Map id → { parent, children }) y la
// padre que elija el técnico → { kind: 'new' | 'join', parent, defaultParent, links: [[hija, padre]], note } o
// { problem }. Si ninguna tiene relaciones, un grupo nuevo; si alguna es de un grupo, las demás se unen a él. De dos
// grupos no se puede: Remedy no deja que una padre sea hija de otra.
export const planDelGrupo = (issue, elegidas, relaciones, elegida) => {
  const miembros = [issue, ...elegidas];
  const relacion = (id) => relaciones.get(id) ?? { parent: '', children: [] };
  // su grupo en Remedy: la padre de la que es hija, ella misma si tiene hijas, o ninguno
  const grupoDe = (id) => relacion(id).parent || (relacion(id).children.length ? id : null);
  const grupos = [...new Set(miembros.map((m) => grupoDe(m.id)).filter(Boolean))];
  if (grupos.length > 1) return { problem: `Son de grupos distintos (los de ${grupos.join(' y ')}): Remedy no deja que una padre sea hija de otra. Relaciona con un solo grupo.` };
  if (grupos.length) {
    const [padre] = grupos;
    if (elegida && elegida !== padre) return { problem: `El grupo ya tiene padre: ${padre}.` };
    const seUnen = miembros.filter((m) => m.id !== padre && !grupoDe(m.id));
    if (!seUnen.length) return { problem: `Ya son todas del grupo de ${padre}.` };
    const otras = seUnen.filter((m) => m.id !== issue.id).map((m) => m.id);
    return {
      kind: 'join', parent: padre, defaultParent: padre, links: seUnen.map((m) => [m.id, padre]),
      note: `Recurrencia: ${seUnen.includes(issue) ? 'se une' : 'se le unen'} al grupo de ${padre}${otras.length ? ` (${otras.join(', ')})` : ''}.`,
    };
  }
  const porDefecto = padrePorDefecto(miembros).id;
  if (elegida && !miembros.some((m) => m.id === elegida)) return { problem: `${elegida} no es de este grupo.` };
  const padre = elegida || porDefecto;
  const hijas = miembros.filter((m) => m.id !== padre).map((m) => m.id);
  return {
    kind: 'new', parent: padre, defaultParent: porDefecto, links: hijas.map((id) => [id, padre]),
    note: `Recurrencia: grupo nuevo de ${miembros.length} incidencias. La padre es ${padre}${padre === issue.id ? ' (esta)' : ''}; sus hijas, ${hijas.join(', ')}.`,
  };
};

// Dónde se ha buscado, por los filtros del método: «en el centro BR (100297)», «en el módulo EPAC (SISU)»
export const dondeSeBusco = (issue, nombres) => {
  const nombre = nombres.get(issue.center);
  return issue.sisu ? `en el módulo ${moduloDe(issue)} (SISU)` : `en el centro ${nombre ? `${nombre} (${issue.center})` : issue.center}`;
};
export const notaSinRecurrencia = (issue, nombres) => `Sin recurrencia: no hay otras incidencias abiertas del mismo problema ${dondeSeBusco(issue, nombres)}.`;

// Su grupo en Remedy, para dibujarlo: su padre y las hijas de esa padre (las que dice la padre y las de la foto que la
// tienen de padre), cada una en breve con el nombre de su centro y su módulo; la que no está en la foto, solo su número
// (missing). Sin grupo, null.
export const grupoDe = (issue, issues, nombres) => {
  const raiz = issue.parent || (hijasDe(issue).length ? issue.id : '');
  if (!raiz) return null;
  const porId = new Map([...issues, issue].map((i) => [i.id, i]));
  const nodo = (id) => {
    const i = porId.get(id);
    return i ? { ...breve(i), centerName: nombres.get(i.center) || '', module: moduloDe(i) } : { id, missing: true };
  };
  const hijas = new Set([...hijasDe(porId.get(raiz) ?? {}), ...[...porId.values()].filter((i) => i.parent === raiz).map((i) => i.id)]);
  return { parent: nodo(raiz), children: [...hijas].map(nodo) };
};

// La recurrencia con unos filtros (por defecto, los del método) → { filters, method, options, centerName, parent,
// children, group, candidates, note }: lo buscado, los del método, por qué se puede filtrar, el nombre de su centro, su
// familia en Remedy, su grupo para el grafo, las abiertas que los cumplen y la nota de sin recurrencia
export const recurrenciaDe = (issue, issues, filtros = filtrosDelMetodo(issue)) => {
  const nombres = nombresDeCentros(issues);
  return {
    filters: filtros,
    method: filtrosDelMetodo(issue),
    options: opcionesDeBusqueda(issue, issues, nombres, ABIERTAS),
    centerName: nombres.get(issue.center) || '',
    parent: issue.parent || null,
    children: hijasDe(issue),
    group: grupoDe(issue, issues, nombres),
    candidates: candidatasDe(issue, issues, filtros, ABIERTAS).map(tarjetaDe(issue, nombres)),
    note: notaSinRecurrencia(issue, nombres),
  };
};

// Los pasos del método: la recurrencia está hecha si está relacionada o tiene su nota; los antecedentes, si tienen la
// suya (worklog: las de Remedy y, si se le dan, las de SIA)
export const pasosDe = (issue) => {
  const ultima = ultimaDeCada(issue.worklog);
  return { recurrence: Boolean(issue.parent || hijasDe(issue).length || ultima.recurrence), background: Boolean(ultima.background), backgroundNote: ultima.background?.text ?? null };
};

// el periodo pedido, en días: uno de los que se pueden buscar o, si no, el máximo
export const periodoDe = (dias) => (PERIODOS.includes(Number(dias)) ? Number(dias) : PERIODOS.at(-1));

// «INC… (resuelta el 03/11/2026)»
const dia = (minuto) => `${minuto.slice(8, 10)}/${minuto.slice(5, 7)}/${minuto.slice(0, 4)}`;
export const hechaTexto = (i) => `${i.id} (${i.status === 'CLOSED' ? 'cerrada' : 'resuelta'}${i.resolved ? ` el ${dia(i.resolved)}` : ''})`;

// La nota [ANTECEDENTES] de los relacionados ahora
export const notaDeAntecedentes = (elegidas, plan) => `Antecedentes: ${elegidas.map(hechaTexto).join(', ')}. ${plan.kind === 'join'
  ? `Relacionados en Remedy con el grupo de ${plan.parent}` : `Relacionados en Remedy en un grupo nuevo, con ${plan.parent} de padre`}.`;
