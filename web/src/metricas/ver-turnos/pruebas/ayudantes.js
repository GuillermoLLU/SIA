import { crearPestanaTurnos } from '../ver-turnos.js';
import { reloj } from './ayudantes-calculos.js';
import { LUNES } from './constantes-calculos.js';
import { ABIERTAS, COLUMNAS, LADO, NOMBRES, SISTEMAS, TIPOS, TODAS, UN_LADO } from './constantes.js';

const parte = (l, cumple) => (l.length ? l.filter(cumple).length / l.length : null);

const modeloDePrueba = ({ lados = UN_LADO, filtros = {}, periodo = [0, 14 * 1440] }) => {
  const pedidas = [];
  return {
    C: COLUMNAS, OPEN: ABIERTAS, S: { f: filtros, sides: lados, d0: periodo[0], d1: periodo[1] }, SNAP: 10 * 1440, BASE: LUNES, PRIOS: [1, 2], STYPE: TIPOS, pedidas,
    DIMS: { ss: { get: (i) => SISTEMAS[i], label: (k) => ['SISU', 'SGA'][k] } }, clock: reloj,
    CMP: () => lados[1] !== null, CO: () => (lados[1] ? [0, 1] : [0]), bySide: (l) => [0, 1, 2].map((k) => l.filter((i) => LADO[i] === k)),
    periodSlots: () => [10, 10, 10, 4, 4, 4],
    stats: (l) => ({ n: l.length, sla: parte(l, (i) => COLUMNAS.pr[i] === 1), inShift: parte(l, (i) => COLUMNAS.ip[i] >= 0 && COLUMNAS.ip[i] < 100), resInShift: parte(l, (i) => COLUMNAS.res[i] >= 0), ip: l.length ? 60 * l.length : null, avg: 90 * l.length, resolved: l.filter((i) => COLUMNAS.res[i] >= 0).length }),
    shiftWork: (l) => [0, 1, 2, 3, 4, 5].map((k) => ({ turns: l.filter((i) => TIPOS[i] === k).length, resolved: l.filter((i) => TIPOS[i] === k && COLUMNAS.res[i] >= 0).length, people: k ? 1.5 : null, perPerson: k ? 2 : null })),
    carry: (l) => [0, 1, 2, 3, 4, 5].map((k) => { const d = l.filter((i) => TIPOS[i] === k); return [d.filter((i) => COLUMNAS.ip[i] >= 0 && COLUMNAS.ip[i] < 100).length, d.filter((i) => COLUMNAS.ip[i] >= 100).length, 0, d.filter((i) => COLUMNAS.ip[i] < 0).length]; }),
    widen: (filas, dimensiones) => { pedidas.push(`ancho ${dimensiones}`); return filas; },
  };
};

const herramientasDePrueba = (m, ui) => ({
  m, ui,
  ch: {
    card: (titulo, cuerpo, o) => `<card «${titulo}» ${o.span} sub=«${o.sub}»>${cuerpo}</card>`,
    kpis: (...partes) => `<kpis>${partes.join('')}</kpis>`,
    kpiCo: (nombre, cifras, formato, o) => `<kpico «${nombre}» ${cifras.map((c) => `${formato(c)}·${o.val(c)}`).join(' ')} mejor=${o.better} «${o.note}»>`,
    heat: (fila, columna, ancho, alto, o) => `<mapa ${fila}×${columna} ${ancho}×${alto} ${[0, 1, 2].filter(o.skipR)} ${o.orderR} ${o.orderC}>`,
    diff: (a, b, formato, valor, mejor) => `${formato(a)}|${formato(b)}|${valor(a)}|${valor(b)}|${mejor}`,
  },
  name: (k) => NOMBRES[k],
  grid: (...partes) => `<grid>${partes.join('')}</grid>`,
  ask: (pestana) => `<ask ${pestana}>`,
  focusCls: (f) => (f === 'tu:1|we:0' || f === 'ts:1' || f === 'dow:0|hour:9' ? 'mt-sel' : ''),
  yGrid: (dibujo, y, max) => `<rejilla ${dibujo.W} ${max.toFixed(2)}>`,
  resAt: (i) => (COLUMNAS.res[i] >= 0 ? COLUMNAS.res[i] : null),
  startAt: (i) => (COLUMNAS.ip[i] >= 0 ? COLUMNAS.rep[i] + COLUMNAS.ip[i] : null),
});

export const pintar = (opciones = {}, ui = {}) => {
  const m = modeloDePrueba(opciones);
  return { html: crearPestanaTurnos(herramientasDePrueba(m, ui))(opciones.filas ?? TODAS), pedidas: m.pedidas };
};
