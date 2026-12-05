import { esc } from '../../ui/html.js';
import { mesesComoFilas } from './ayudantes-filas.js';

export const cabeceraDeBloque = (titulo, nota, n) => `<th class="mt-gl" rowspan="${n}">${esc(titulo)}${nota ? `<small>${esc(nota)}</small>` : ''}</th>`;

export const filasPorMes = (t, filas0, celdas, etiqueta, sinVacios) => {
  const filas = t.wide(filas0, ['month:0']);
  return mesesComoFilas(t.m).filter(([, cumple]) => !sinVacios || filas.some(cumple)).map(([nombre, cumple, filtro]) => `<tr class="mt-clk ${t.focusCls(filtro)}" data-f="${filtro}"><${etiqueta}${etiqueta === 'th' ? ' class="mt-r"' : ''}>${nombre}</${etiqueta}>${celdas(filas.filter(cumple))}</tr>`).join('');
};
