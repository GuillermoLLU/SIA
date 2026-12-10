import { numero } from '../compartido/ayudantes-formato.js';
import { ensanchar } from '../compartido/ayudantes-ancho.js';

export const LLEGADAS = {
  total: '<th class="mt-num">Total</th>', filas: (t, l) => ensanchar(t.m, l, ['dow:0', 'hour:0']), foco: (t, d, h) => t.focusCls(`dow:${d}|hour:${h}`),
  filtro: (d, h) => `data-f2="dow:${d}|hour:${h}"`, suma: (r) => `<td class="mt-num mt-total">${numero(r.reduce((x, y) => x + y, 0))}</td>`,
};
export const RESOLUCIONES = { total: '', filas: (t, l) => l, foco: () => '', filtro: () => '', suma: () => '' };
