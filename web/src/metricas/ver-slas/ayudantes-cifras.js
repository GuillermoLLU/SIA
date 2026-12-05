import { PLURALES } from './constantes.js';

export const etiquetaDePrioridad = (m, p) => `% ${PLURALES[m.DI.prio[p]]} a tiempo`;

export const notaDePrioridad = (m, p) => `empezadas en ${m.slaLabel(p).split(' · ')[1]}`;

export const estaElegido = (m, filtro) => {
  const [dim, k] = filtro.split(':');
  return m.isSel(dim, +k);
};

export const cifraConFiltro = (t, [etiqueta, valor, nota], filtro) => {
  const activo = estaElegido(t.m, filtro);
  return t.ch.kpi(etiqueta, valor, nota, `mt-clk${activo ? ' mt-on' : ''}`, `data-kf="${filtro}" role="button" tabindex="0" aria-pressed="${activo}" data-tip="${activo ? 'Clic para quitar el filtro.' : 'Clic para ver solo estas.'}"`);
};
