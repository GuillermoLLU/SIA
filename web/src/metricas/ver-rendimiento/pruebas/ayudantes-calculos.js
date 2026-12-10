import { DIA, LUNES } from './constantes-calculos.js';

const columna = (filas, k, d) => filas.map((f) => f[k] ?? d);

export const modelo = (filas, { snap = 10000, periodo = [0, 7 * DIA], fin = 7 * DIA, filtros = {}, lados = [0], comparando = false, columnas = {} } = {}) => {
  const pedidas = [];
  return {
    C: { rep: columna(filas, 'rep', 0), res: columna(filas, 'res', -1), ip: columna(filas, 'ip', -1), fa: columna(filas, 'fa', -1), aPv: columna(filas, 'aPv', 0), aPc: columna(filas, 'aPc', 0), lm: columna(filas, 'lm', -1), pr: columna(filas, 'pr', 1), ...columnas },
    OPEN: columna(filas, 'open', 0), SNAP: snap, BASE: LUNES, END_D: fin, S: { d0: periodo[0], d1: periodo[1], f: filtros }, PRIOS: [1, 2, 3], pedidas,
    DIMS: {
      ss: { get: (i) => filas[i].ss ?? 1, label: (k) => ['SISU', 'SGA'][k] }, sit: { get: (i) => filas[i].sit ?? 0 }, age: { get: (i) => filas[i].age ?? 0, label: (k) => `Edad ${k}` },
      pr: { label: (p) => `P${p}` }, k3: { get: (i) => filas[i].k3 ?? 0, label: (k) => `Tipo ${k}` }, mo: { get: (i) => filas[i].mo ?? 0, label: (k) => `Módulo ${k}` },
    },
    CO: () => lados, CMP: () => comparando, bySide: (l) => [0, 1].map((k) => l.filter((i) => (filas[i].lado ?? 0) === k)),
    widen: (l, dimensiones, opciones) => { pedidas.push([dimensiones, opciones?.now ?? false, opciones?.keep?.(0) ?? null]); return l; },
    today: () => filas.map((_, i) => i),
    isSel: (d, k) => !!filtros[d]?.has(k),
  };
};

export const todas = (filas) => filas.map((_, i) => i);

const resuelta = (m) => (i) => m.C.res[i] >= 0 && m.C.res[i] !== 20;

const escalada = (m) => (i) => m.C.aPv[i] > 0;

export const herramientas = (m, ui = {}) => ({ m, ui, name: (k) => ['Empresa', 'Otra'][k], solved: resuelta(m), escd: escalada(m) });
