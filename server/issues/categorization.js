// La categorización de una issue y su título, como se editan en la pestaña
// Categorización (dominio puro). Se escriben en Remedy.
//
// - El título es lo que el técnico añade al resumen de Remedy tras « - »: el
//   resumen nace como «100297 Alta ECOM CADENAS BR 287» (centro, prioridad y
//   sistema) y queda «100297 Alta ECOM CADENAS BR 287 - Fallo botón escáner PDA».
//   La parte de antes (base) no se toca. Es opcional.
// - La categorización de producto (niveles 1 a 3 y nombre de producto) y la
//   operacional (una sola categoría) se eligen del catálogo de Remedy, en cascada:
//   cada nivel ofrece lo que cuadra con los anteriores. Es obligatorio cubrir
//   todo nivel que tenga opciones; uno sin opciones en el catálogo va vacío.
// - Las categorías operacionales de petición solo valen en un ticket de petición
//   de servicio (User Service Request), que el equipo no lleva; uno de incidencia
//   (cualquier otro tipo, o sin tipo) solo tiene las de incidencia.
import { fail } from './draft.js';

export const PRODUCT_FIELDS = ['Product Categorization Tier 1', 'Product Categorization Tier 2', 'Product Categorization Tier 3', 'Product Name'];
// la operacional es una sola categoría (las del conocimiento); Remedy la guarda en su nivel 3
export const OPERATIONAL_FIELDS = ['Categorization Tier 3'];
export const SUMMARY_MAX = 100;   // el resumen de Remedy, como en Helix
const REQUEST_TYPES = new Set(['User Service Request']);
// las categorías operacionales de petición (contexto SIA del conocimiento, «Categorías
// operacionales de petición en Remedy»; la web tiene las mismas, categorization-meanings.js)
export const REQUEST_CATEGORIES = ['TAREA PROGRAMADA', 'USUARIOS', 'POS.ALMACENAMIENTO', 'MAESTROS', 'CANCEL Y CIERRES', 'SOPORTE FUNCIONAL', 'OTRAS SOLICITUDES'];
const REQUEST = new Set(REQUEST_CATEGORIES);
export const isRequest = (serviceType) => REQUEST_TYPES.has(String(serviceType ?? '').trim());
// El nombre de producto, de momento simulado: GESTION, con cualquier producto (hasta leerlo de Remedy; el Remedy falso
// lo acepta igual, server/entorno-falso/remedy/remedy.js). Lo usa también la categorización de bug al escalar a un N3.
export const MOCK_PRODUCT_NAME = 'GESTION';
// cada producto (sus tres niveles, sin repetir) con el nombre simulado, además de los que traiga el catálogo
const withMockName = (rows) => {
  const products = new Map(rows.filter((r) => r[0]).map((r) => [r.slice(0, 3).join('\u0000'), r.slice(0, 3)]));
  const known = new Set(rows.map((r) => r.join('\u0000')));
  return [...rows, ...[...products.values()].map((p) => [...p, MOCK_PRODUCT_NAME]).filter((r) => !known.has(r.join('\u0000')))];
};
// BUG DEL SISTEMA no se elige a mano: la pone SIA al escalar a un N3 o al unirla a un escalado de un N3 (escalate.js),
// junto con la etiqueta ITD, que es la que dice que está escalada a un N3. No hay bug sin ella ni sin su ticket en el
// número de proveedor. Con los dos, ya no se cambia (bugLocked); sin ellos, es un error que hay que corregir: no vale
// como categoría (categorizationMissing la da por falta) y se elige otra.
export const BUG_CATEGORY = 'BUG DEL SISTEMA';
export const N3_TAG = 'ITD';
const hasTag = (tags, tag) => String(tags ?? '').split(';').some((t) => t.trim().split('=')[0] === tag);
export const bugLocked = (issue) => issue?.categorization?.operational === BUG_CATEGORY && hasTag(issue.tags, N3_TAG) && !!String(issue.vendorTicket ?? '').trim();
export const BUG_MANUAL = `${BUG_CATEGORY} no se elige a mano: la pone SIA al escalar a un N3 o al unirla a un escalado de un N3 (con la etiqueta ${N3_TAG}).`;
export const BUG_FIXED = `Es un bug escalado (${BUG_CATEGORY}): su categoría operacional no se cambia a mano.`;
// lo elegido contra eso → el rechazo, o null
export const bugProblem = (issue, chosen) => {
  if (bugLocked(issue)) return chosen === BUG_CATEGORY ? null : BUG_FIXED;
  return chosen === BUG_CATEGORY ? BUG_MANUAL : null;
};

// El catálogo de un ticket: el de producto, con el nombre simulado; el operacional, solo con las categorías de su tipo
// (las de petición, por su nivel 3) y, de BUG DEL SISTEMA, solo ella si ya es un bug escalado (bug) y si no, sin ella
export const catalogFor = (catalog, serviceType, { bug = false } = {}) => {
  const request = isRequest(serviceType);
  const own = catalog.operational.filter((r) => REQUEST.has(r[0]) === request);
  return { product: withMockName(catalog.product), operational: own.filter((r) => (r[0] === BUG_CATEGORY) === bug) };
};
const SEP = ' - ';
const PRODUCT_LABELS = ['Producto · nivel 1', 'Producto · nivel 2', 'Producto · nivel 3', 'Nombre de producto'];
const OPERATIONAL_LABELS = ['Categoría operacional'];

// «base - título» → { base, title }; sin « - », todo es base
export const splitTitle = (summary) => {
  const s = String(summary ?? '').trim();
  const at = s.indexOf(SEP);
  return at < 0 ? { base: s, title: '' } : { base: s.slice(0, at).trim(), title: s.slice(at + SEP.length).trim() };
};
export const summaryOf = (base, title) => (title ? `${base}${SEP}${title}` : base);
// lo que cabe de título detrás de la base
export const titleMax = (base) => Math.max(0, SUMMARY_MAX - base.length - SEP.length);

// Las entradas de un catálogo de Remedy → [[nivel1, nivel2, …]] con '' en lo vacío
export const catalogRows = (entries, fields) => entries.map((e) => fields.map((f) => String(e[f] ?? '').trim()));

// Las opciones del nivel k (0…) con lo elegido en los anteriores: las que hay, sin repetir ni vacías
export const levelOptions = (rows, chosen, k) => [...new Set(rows
  .filter((r) => chosen.slice(0, k).every((v, i) => r[i] === v))
  .map((r) => r[k])
  .filter(Boolean))].sort((a, b) => a.localeCompare(b));

// Lo que falta o no vale de una categorización → [etiqueta]: cada nivel con opciones, elegido
// entre ellas; uno sin opciones, vacío. Desde el primero que falla, los de debajo se piden si
// alguna entrada bajo lo bien elegido los tiene: así se dice de una vez todo lo que falta.
export const missingLevels = (rows, chosen, labels) => {
  let matched = rows, ok = true;
  return labels.filter((label, k) => {
    const options = [...new Set(matched.map((r) => r[k]).filter(Boolean))];
    if (!ok) return options.length > 0;
    if (options.length ? !options.includes(chosen[k]) : chosen[k] !== '') { ok = false; return true; }
    matched = matched.filter((r) => r[k] === chosen[k]);
    return false;
  });
};

// Lo que le falta a la categorización de una issue para poder resolverla → [etiqueta]: el título (lo que va tras
// « - » en el resumen) y, con el catálogo de Remedy (catalog, o null sin Remedy: entonces solo el título), cada nivel
// de producto y el operacional, como al guardarla (missingLevels, con las operacionales de su tipo de ticket)
export const categorizationMissing = (issue, catalog) => {
  const missing = splitTitle(issue.summary).title ? [] : ['Título'];
  if (!catalog) return missing;
  const c = issue.categorization || { product: ['', '', ''], productName: '', operational: '' };
  const own = catalogFor(catalog, issue.serviceType, { bug: bugLocked(issue) });
  return [...missing, ...missingLevels(own.product, [...c.product, c.productName], PRODUCT_LABELS), ...missingLevels(own.operational, [c.operational], OPERATIONAL_LABELS)];
};

// Lo que llega de la web → { title, product: [4], operational: [1] }, o el error
const texts = (list, n) => {
  if (!Array.isArray(list) || list.length !== n) throw fail('La categorización no es válida.');
  return list.map((v) => String(v ?? '').trim());
};
export const cleanCategorization = (body) => ({
  title: String(body?.title ?? '').trim(),
  product: texts(body?.product, PRODUCT_FIELDS.length),
  operational: texts(body?.operational, OPERATIONAL_FIELDS.length),
});

// Se comprueba todo contra el catálogo y el largo del resumen → los valores de Remedy, o el error
// catalog: { product: rows, operational: rows } (catalogRows)
export const categorizationValues = ({ title, product, operational }, catalog, summary) => {
  const missing = [...missingLevels(catalog.product, product, PRODUCT_LABELS), ...missingLevels(catalog.operational, operational, OPERATIONAL_LABELS)];
  if (missing.length) throw fail(`Falta por cubrir: ${missing.join(', ')}.`);
  const { base } = splitTitle(summary);
  if (title.length > titleMax(base)) throw fail(`El título no cabe: como mucho ${titleMax(base)} caracteres.`);
  const blankToNull = (v) => v || null;
  return {
    Description: summaryOf(base, title),
    ...Object.fromEntries(PRODUCT_FIELDS.map((f, k) => [f, blankToNull(product[k])])),
    ...Object.fromEntries(OPERATIONAL_FIELDS.map((f, k) => [f, blankToNull(operational[k])])),
  };
};
