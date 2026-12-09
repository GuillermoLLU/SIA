import { esc } from '../../ui/html.js';
import { mesesComoFilas } from './ayudantes-filas.js';
import { ensanchar } from './ayudantes-ancho.js';

export const cabeceraDeBloque = (titulo, nota, n) => `<th class="mt-gl" rowspan="${n}">${esc(titulo)}${nota ? `<small>${esc(nota)}</small>` : ''}</th>`;

export const filasPorMes = (t, filas0, celdas, etiqueta, sinVacios) => {
  const filas = ensanchar(t.m, filas0, ['month:0']);
  return mesesComoFilas(t.m).filter(([, cumple]) => !sinVacios || filas.some(cumple)).map(([nombre, cumple, filtro]) => `<tr class="mt-clk ${t.focusCls(filtro)}" data-f="${filtro}"><${etiqueta}${etiqueta === 'th' ? ' class="mt-r"' : ''}>${nombre}</${etiqueta}>${celdas(filas.filter(cumple))}</tr>`).join('');
};

const columnas = (grupos) => `<colgroup><col class="mt-first">${grupos.map(([, n]) => Array.from({ length: n }, (_, j) => `<col${j ? '' : ' class="mt-gsep"'}>`).join('')).join('')}</colgroup>`;

export const tabla = (primera, cabeceras, filasHtml, grupos) => `<div class="mt-tablewrap"><table ${grupos ? 'class="mt-fixed"' : ''}>${grupos ? columnas(grupos) : ''}<thead>${grupos ? `<tr class="mt-cgrp"><th></th>${grupos.map(([l, n]) => `<th colspan="${n}">${l}</th>`).join('')}</tr>` : ''}<tr><th>${primera}</th>${cabeceras.map(([l, tip]) => `<th class="mt-num" ${tip ? `data-tip="${esc(tip)}"` : ''}>${l}</th>`).join('')}</tr></thead><tbody>${filasHtml}</tbody></table></div>`;
