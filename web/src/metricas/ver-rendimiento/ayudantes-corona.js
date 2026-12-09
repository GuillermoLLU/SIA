import { esc } from '../../ui/html.js';
import { enPorcentaje, numero } from '../compartido/ayudantes-formato.js';
import { cuantasEnEstado } from './ayudantes-barras.js';
import { cabecera } from './ayudantes-cabecera.js';
import { ESTADOS } from './constantes-corona.js';

const filaDeEstado = (t, total, cuantas) => (p) => `<tr class="mt-clk ${t.focusCls(p.f)}" data-f${p.f.includes('|') ? '2' : ''}="${p.f}" data-tip="${esc(p.tip)}"><th><i class="mt-dn-sw mt-dn-${p.cls}"></i>${p.label}</th><td class="mt-num"><b>${numero(cuantas(p))}</b><small>${enPorcentaje(cuantas(p) / total)}</small></td></tr>`;

const cuerpoDeLaCorona = (t, l) => {
  if (!l.length) return '<p class="mt-none-open">Sin incidencias</p>';
  const cuantas = cuantasEnEstado(t.m, l), salen = ESTADOS.filter((p) => p.cls !== 'otro' || cuantas(p));
  return `<div class="mt-dn">${t.ch.donut(salen.map((p) => ({ ...p, v: cuantas(p) })), [numero(l.length), 'incidencias'], 116)}<table class="mt-dn-legend">${salen.map(filaDeEstado(t, l.length, cuantas)).join('')}</table></div>`;
};

export const tarjetaDeLaCorona = (t, sd, listas, span) => (j) => t.ch.card(`${cabecera(sd, j)}En qué estado está`, cuerpoDeLaCorona(t, listas[j]),
  { span, tip: 'Lo abierto ahora que se abrió hasta el final del periodo, por su estado, y lo resuelto o cerrado en el periodo. Clic en un estado para filtrar.' });
