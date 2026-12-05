import { crearPestanaTiempos } from '../ver-tiempos.js';
import { ABIERTAS, AHORA, COLUMNAS, LADO, NOMBRES, PROBLEMAS, SITUACION, TODAS } from './constantes.js';

export const modeloDePrueba = ({ comparando = false, columnas = COLUMNAS, abiertas = ABIERTAS, situacion = SITUACION, filas = TODAS, lado = LADO, jira = true, elegido = [] } = {}) => {
  const pasos = [];
  return {
    BASE: Date.UTC(2026, 0, 1), SNAP: AHORA, S: { d0: 1440, d1: 2880 }, C: columnas, OPEN: abiertas, pasos,
    DI: { prio: ['', 'HIGH'], status: ['', 'ASSIGNED'], reason: [''] },
    data: { meta: jira ? { jira: { at: '2026-01-01T00:00:00Z' } } : {} },
    DIMS: {
      sit: { get: (i) => situacion[i] }, mo: { label: (k) => `Módulo ${k}` }, ce: { label: (k) => `Centro ${k}` }, as: { label: (k) => `Persona ${k}` },
      pc: { label: (k) => PROBLEMAS[k] ?? 'Sin clasificar', get: (i) => columnas.pc?.[i] ?? 0 },
    },
    CMP: () => comparando, CO: () => (comparando ? [1, 0] : [0]),
    today: (ancho, sin) => { pasos.push(`hoy ${ancho ?? '-'} ${sin ?? '-'}`); return filas; },
    rows: (dim) => { pasos.push(`filas ${dim}`); return filas; },
    bySide: (lista) => [lista.filter((i) => lado[i] === 0), lista.filter((i) => lado[i] === 1), []],
    isSel: (dim, k) => elegido.includes(`${dim}:${k}`),
    anySel: (dim) => elegido.some((e) => e.startsWith(`${dim}:`)),
  };
};

export const herramientasDePrueba = (m, ui = {}) => ({
  m, ui,
  ch: { card: (titulo, cuerpo, o) => `<card «${titulo}» ${o.span} sub=«${o.sub ?? ''}»>${cuerpo}</card>` },
  name: (k) => NOMBRES[k],
  grid: (...partes) => `<grid>${partes.join('')}</grid>`,
  ask: (pestana) => `<ask ${pestana}>`,
});

export const pintar = (opciones = {}, ui = {}, filas = null) => {
  const m = modeloDePrueba(opciones), html = crearPestanaTiempos(herramientasDePrueba(m, ui))(filas ?? m.today());
  return { m, ui, html };
};

export const laSabana = (m, ui) => ui.timesSheet.cols.map(([nombre, valor, cifra]) => [nombre, cifra ?? '', ui.timesSheet.list.map((i) => valor(m, i))]);
