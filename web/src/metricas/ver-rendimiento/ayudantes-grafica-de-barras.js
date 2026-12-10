import { esc } from '../../ui/html.js';
import { numero } from '../compartido/ayudantes-formato.js';
import { SIN_DATOS } from './constantes.js';

const barra = (t, k, unidad, max) => (r) => `<div class="mt-hb-row mt-clk ${t.focusCls(r.f)}" data-f="${r.f}" data-tip="${esc(`${r.label}: ${numero(r.v)} ${unidad}\nClic para filtrar toda la página.`)}"><span class="mt-hb-x">${esc(r.label)}</span>
      <span class="mt-hb-track"><i class="mt-c${k}" style="width:${(r.v / max * 100).toFixed(1)}%"></i></span><span class="mt-hb-v">${numero(r.v)}</span></div>`;

export const graficaDeBarras = (t, filas, k, unidad) => (filas.length ? `<div class="mt-hb">${filas.map(barra(t, k, unidad, Math.max(1, ...filas.map((r) => r.v)))).join('')}</div>` : SIN_DATOS);
