import { esc } from '../../ui/html.js';
import { enPorcentaje } from '../compartido/ayudantes-formato.js';
import { tono } from '../compartido/ayudantes-tono.js';
import { TONO_FUERTE } from '../compartido/constantes-tono.js';

export const cabeceraDelCorte = (x) => `<th class="mt-r ${x.f ? 'mt-clk' : ''}" ${x.f ? `data-f="${x.f}"` : ''}>${x.label}</th>`;

export const cabeceraComparando = (t, x, n) => `${x.k ? '' : `<th class="mt-r ${x.f ? 'mt-clk' : ''}" rowspan="${n}" ${x.f ? `data-f="${x.f}"` : ''}>${x.label}</th>`}<th class="mt-r mt-ttr-who" data-tip="${esc(t.name(x.k))}"><i class="mt-sw mt-c${x.k}"></i>${esc(t.name(x.k))}</th>`;

export const claseDeLaFila = (x, ultima, comparando) => `${ultima && !x.k ? 'mt-tot' : ultima ? 'mt-tot2' : ''} ${comparando && !x.k ? 'mt-gfirst' : ''}`;

export const quienEs = (t, x, comparando) => (comparando ? ` · ${t.name(x.k)}` : '');

export const celdaDelReparto = (x, k, contexto, cls, filtro, ayuda) => {
  const parte = x.c[k] / (x.n || 1), a = contexto.ultima ? 0 : tono(parte, contexto.max);
  return `<td class="${cls} ${a > TONO_FUERTE ? 'mt-hot' : ''}" style="--mt-a:${a}%" ${filtro} data-tip="${esc(ayuda(parte))}">${x.c[k] ? enPorcentaje(parte) : ''}</td>`;
};
