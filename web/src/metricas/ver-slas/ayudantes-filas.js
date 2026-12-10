import { paresDeSla } from './ayudantes-sla.js';
import { ensanchar } from '../compartido/ayudantes-ancho.js';

export const filasPorLado = (t, filas0, definiciones, total) => {
  const filas = ensanchar(t.m, filas0, definiciones.map(([, , filtro]) => filtro)), porLado = t.m.bySide(filas);
  return [...definiciones.filter(([, cumple]) => filas.some(cumple)).map(([label, cumple, filtro]) => ({ label, x: paresDeSla(t.m, porLado.map((l) => l.filter(cumple))), cls: `mt-clk ${t.focusCls(filtro)}`, attrs: `data-f="${filtro}"` })),
    { label: total, x: paresDeSla(t.m, porLado), cls: 'mt-tot' }];
};
