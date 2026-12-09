import { numero } from '../compartido/ayudantes-formato.js';
import { tono } from '../compartido/ayudantes-tono.js';
import { TONO_FUERTE } from '../compartido/constantes-tono.js';
import { relojSemanal } from './ayudantes-turnos.js';
import { DIAS_DE_LA_SEMANA } from './constantes.js';

export const mapaDeLaSemana = (t, lista, at, modo, cambios) => {
  const borde = (h) => cambios.includes(h), { hh, max } = relojSemanal(t.m, modo.filas(t, lista), at);
  const celda = (d) => (v, h) => {
    const a = tono(v, max);
    return `<td class="${a > TONO_FUERTE ? 'mt-hot' : ''} ${borde(h) ? 'mt-shift' : ''} ${modo.foco(t, d, h)}" style="--mt-a:${a}%" ${modo.filtro(d, h)} data-tip="${DIAS_DE_LA_SEMANA[d]} ${h}:00–${h}:59\n${numero(v)} incidencias">${v || ''}</td>`;
  };
  return `<div class="mt-tablewrap"><table class="mt-hm mt-hours"><thead><tr><th></th>${hh[0].map((_, h) => `<th class="${borde(h) ? 'mt-shift' : ''}">${h}</th>`).join('')}${modo.total}</tr></thead><tbody>${hh.map((r, d) => `<tr><th class="mt-r">${DIAS_DE_LA_SEMANA[d]}</th>${r.map(celda(d)).join('')}${modo.suma(r)}</tr>`).join('')}</tbody></table></div>`;
};
