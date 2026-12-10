import { LOS_PRIMEROS_SERVICIOS } from './constantes.js';
import { SIN_IA } from '../compartido/constantes-ia.js';
import { cifrasDeIa } from '../compartido/ayudantes-ia.js';
import { filasPorPrioridad } from '../compartido/ayudantes-filas.js';
import { ensanchar } from '../compartido/ayudantes-ancho.js';
import { porCabeza } from '../compartido/ayudantes-lados.js';

const conIa = (t) => (i) => t.m.DIMS.ia.get(i) !== SIN_IA;

export const paresDeIa = (t, listas) => {
  const H = porCabeza(t.m);
  return [0, 1].map((k) => {
    const s = cifrasDeIa(listas[k], t.m.C), r = t.m.stats(listas[k].filter(conIa(t)));
    return { ...s, r, H: H[k], vol: s.n / H[k], iaVol: s.ia / H[k], avg: r.resolved ? r.avg : null, reop: s.ia ? r.reop : null };
  });
};

export const filasDeIa = (t, filas0, definiciones, total) => {
  const filas = ensanchar(t.m, filas0, definiciones.map(([, , filtro]) => filtro)), porLado = t.m.bySide(filas);
  return [...definiciones.filter(([, cumple]) => filas.some(cumple)).map(([label, cumple, filtro]) => ({ label, x: paresDeIa(t, porLado.map((l) => l.filter(cumple))), cls: `mt-clk ${t.focusCls(filtro)}`, attrs: `data-f="${filtro}"` })),
    { label: total, x: paresDeIa(t, porLado), cls: 'mt-tot' }];
};

const servicios = (t, filas) => t.m.group('sv', filas).filter((x) => x.k != null && t.m.DI.svc[x.k]).slice(0, LOS_PRIMEROS_SERVICIOS).map((x) => [t.m.DIMS.sv.label(x.k), (i) => t.m.C.sv[i] === x.k, `sv:${x.k}`]);

const filaDelTrabajo = (t, porLado, todas) => ([etiqueta, cumple, filtro]) => {
  const y = paresDeIa(t, porLado.map((l) => l.filter(cumple)));
  y.forEach((z, k) => { z.part = todas[k].ia ? z.ia / todas[k].ia : null; });
  return { label: etiqueta, x: y, cls: `mt-clk ${t.focusCls(filtro)}`, attrs: `data-f="${filtro}"` };
};

export const filasDelTrabajo = (t, filas0) => {
  const filas = ensanchar(t.m, filas0, ['pr:0', 'sv:0', 'es:0']), porLado = t.m.bySide(filas), todas = paresDeIa(t, porLado), fila = filaDelTrabajo(t, porLado, todas);
  const bloques = [['Prioridad', filasPorPrioridad(t.m)],
    ['Tipo de servicio', servicios(t, filas), 'Los cuatro con más incidencias.'],
    ['Escalado', [['Sin escalar', (i) => !t.escd(i), 'es:0'], ['Escaladas', t.escd, 'es:1']], 'Han estado en Pendiente de un tercero.']]
    .map(([head, definiciones, note]) => ({ head, note, rows: definiciones.filter(([, cumple]) => filas.some(cumple)).map(fila) })).filter((b) => b.rows.length);
  todas.forEach((y) => { y.part = y.ia ? 1 : null; });
  return [...bloques, { label: 'Todo', x: todas, cls: 'mt-tot' }];
};
