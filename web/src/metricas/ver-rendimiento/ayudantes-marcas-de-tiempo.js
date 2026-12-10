import { esc } from '../../ui/html.js';
import { duracion, numero } from '../compartido/ayudantes-formato.js';

export const nada = () => '';

export const marcaDeLaMediana = (total, max, quien) => (total ? `<b class="mt-rd-mark" style="left:${(total / max * 100).toFixed(2)}%" data-tip="${esc(`${quien} · mediana del TTR: ${duracion(total)}`)}"></b>` : '');

export const deCuantasPasan = (b, s) => `, de las ${numero(b.cnt[s.k])} que pasan por ahí`;
