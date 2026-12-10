import { abiertaHtml, plegadaHtml } from './ayudantes-vista-notas.js';
import { FALTAN_LAS_DE_REMEDY, SIN_NOTAS } from './constantes.js';

export const pestanaHtml = (n) => `Seguimiento${n ? `<span>${n}</span>` : ''}`;

export const listaHtml = ({ issue, entradas, abiertas, yoId, ahora }) => [
  issue.worklog ? '' : `<li class="nt-warn" data-marca="faltan-las-de-remedy"><span>${FALTAN_LAS_DE_REMEDY}</span></li>`,
  ...entradas.map((e) => (abiertas.has(e.key) ? abiertaHtml(e, yoId, ahora) : plegadaHtml(e, yoId, ahora))),
  entradas.length ? '' : `<li class="nt-empty" data-marca="sin-notas">${SIN_NOTAS}</li>`,
].join('');

export const panelHtml = (datos) => `<div class="nt-scroll" data-notes-scroll><ol class="nt-list" data-notes-list>${listaHtml({ ...datos, abiertas: new Set() })}</ol></div>`;
