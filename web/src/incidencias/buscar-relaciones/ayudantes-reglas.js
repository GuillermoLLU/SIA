import { cuando } from '../compartido/ayudantes-fechas.js';
import { ANTECEDENTES, HECHAS } from './constantes.js';

export const mismosFiltros = (a, b) => a.center === b.center && a.module === b.module && (a.q || '') === (b.q || '');

// un centro por su nombre (si no lo tiene, su código)
const nombreDelCentro = (options, codigo) => options.center.find((c) => c.code === codigo)?.name || codigo;

// lo que dicen unos filtros: «del centro BR · módulo EPAC · «impresora»», «de todos los centros»
export const filtrosTexto = (f, options) => [f.center ? `del centro ${nombreDelCentro(options, f.center)}` : 'de todos los centros',
  ...(f.module ? [`módulo ${f.module}`] : []), ...(f.q ? [`«${f.q}»`] : [])].join(' · ');

// los filtros de ahora con un cambio; en los antecedentes, con su periodo
export const filtrosCon = (busqueda, paso, palabras, cambio) => ({
  ...busqueda.filters, q: palabras ?? busqueda.filters.q, ...(paso === ANTECEDENTES ? { days: busqueda.days } : {}), ...cambio,
});

// las elegidas, con una marcada o desmarcada
export const conLaElegida = (elegidas, id, marcada) => {
  const nuevas = new Set(elegidas);
  if (marcada) nuevas.add(id);
  else nuevas.delete(id);
  return nuevas;
};

// el papel de una en el plan: la padre, una que se une o una que ya es del grupo
export const papelEn = (plan, id) => {
  if (id === plan.parent) return 'padre';
  return plan.links.some(([hija]) => hija === id) ? 'seUne' : 'dentro';
};

// cuándo: abierta el …, o resuelta o cerrada el …
export const cuandoDe = (i) => (HECHAS.has(i.status) ? `${i.status === 'CLOSED' ? 'cerrada' : 'resuelta'} el ${cuando(i.resolved)}` : `abierta el ${cuando(i.reported)}`);

// lo que se avisa al relacionar
export const avisoDeRelacionar = (r) => r.warning || (r.kind === 'join' ? `Unidas en Remedy al grupo de ${r.parent}.` : `Grupo nuevo en Remedy: la padre es ${r.parent}.`);

// la familia de una tarjeta: hija de… o padre de cuántas
export const familiaDe = (c) => {
  if (c.parent) return `Hija de ${c.parent}`;
  return c.children.length ? `Padre de ${c.children.length}` : '';
};

// lo elegido, en el pie
export const elegidasTexto = (elegidas) => (elegidas.size ? `${elegidas.size} elegida${elegidas.size === 1 ? '' : 's'}: ${[...elegidas].join(', ')}` : 'Marca las que son del mismo problema');
