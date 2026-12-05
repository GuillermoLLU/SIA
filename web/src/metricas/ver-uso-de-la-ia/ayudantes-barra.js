import { esc } from '../../ui/html.js';
import { enPorcentaje, numero } from '../compartido/ayudantes-formato.js';
import { REPARTO } from './constantes.js';

const tramo = (s, [l, k, c]) => (s[k] ? `<i class="${c}" style="width:${(s[k] / s.ia * 100).toFixed(1)}%" data-tip="${esc(`${l}: ${numero(s[k])} de ${numero(s.ia)} (${enPorcentaje(s[k] / s.ia, 1)})`)}"></i>` : '');

export const barraDeIa = (s) => (s.ia ? `<div class="mt-hbar mt-iabar">${REPARTO.map((r) => tramo(s, r)).join('')}</div>` : '');

const linea = ([l, v, c]) => `<div class="mt-kpi-s">${c ? `<i class="${c}"></i>` : ''}<span>${l}</span><b>${v}</b></div>`;

export const caja = (etiqueta, valor, lineas, extra) => `<div class="mt-iabox"><div class="mt-kpi-l">${etiqueta}</div><div class="mt-kpi-v">${valor}</div>${extra}
  ${lineas.map(linea).join('')}</div>`;
