import { crearPestanaPendienteDeCliente } from '../ver-pendiente-de-cliente.js';
import { ABIERTAS, AHORA, COLUMNAS, LADO, MOTIVOS, NOMBRES, SITUACION, TODAS } from './constantes.js';

const agrupar = (C) => (dim, filas, conFilas) => {
  const grupos = new Map();
  for (const i of filas) {
    if (!grupos.has(C[dim][i])) grupos.set(C[dim][i], { k: C[dim][i], n: 0, rows: conFilas ? [] : null });
    grupos.get(C[dim][i]).n++;
    grupos.get(C[dim][i]).rows?.push(i);
  }
  return [...grupos.values()].sort((a, b) => b.n - a.n);
};

const cifra = (formato, val) => (c) => `${formato(c)}·${val(c)}`;

export const modeloDePrueba = ({ ahora = AHORA, comparando = false, columnas = COLUMNAS, situacion = SITUACION, abiertas = ABIERTAS, lado = LADO, filas = TODAS, elegido = [] } = {}) => {
  const pasos = [];
  return {
    C: columnas, OPEN: abiertas, SNAP: ahora, pasos,
    data: { pendingReasons: MOTIVOS }, DI: { prio: ['', 'HIGH', 'LOW'] },
    DIMS: { sit: { get: (i) => situacion[i] }, mo: { label: (k) => `Módulo ${k}` }, ce: { label: (k) => `Centro ${k}` }, as: { label: (k) => `Persona ${k}` } },
    CMP: () => comparando, CO: () => (comparando ? [1, 0] : [0]),
    today: (ancho, sin) => { pasos.push(`hoy ${ancho ?? '-'} ${sin ?? '-'}`); return filas; },
    bySide: (lista) => [lista.filter((i) => lado[i] === 0), lista.filter((i) => lado[i] === 1), []],
    isSel: (dim, k) => elegido.includes(`${dim}:${k}`),
    anySel: (dim) => elegido.some((e) => e.startsWith(`${dim}:`)),
    group: agrupar(columnas),
  };
};

export const herramientasDePrueba = (m, ui = {}) => ({
  m, ui,
  ch: {
    kpis: (...partes) => `<kpis>${partes.join('')}</kpis>`,
    kpiCo: (nombre, cifras, formato, o) => `<kpi «${nombre}» ${cifras.map(cifra(formato, o.val)).join(' ')} mejor=${o.better ?? ''} ${o.tip} elegir=${o.pick ? `${o.pick.attr}/${o.pick.on}` : '-'} «${o.note}»>`,
    card: (titulo, cuerpo, o) => `<card «${titulo}» ${o.span} sub=«${o.sub}»>${cuerpo}</card>`,
  },
  name: (k) => NOMBRES[k],
  grid: (...partes) => `<grid>${partes.join('')}</grid>`,
  ask: (pestana) => `<ask ${pestana}>`,
});

export const laSabana = (m, ui) => ui.cliSheet.cols.map(([nombre, valor, cifra, orden]) => [nombre, cifra ?? '', ui.cliSheet.list.map((i) => valor(m, i)), orden ? ui.cliSheet.list.map((i) => orden(m, i)) : null]);

export const pintar = (opciones = {}, ui = {}, filas = null) => {
  const m = modeloDePrueba(opciones), html = crearPestanaPendienteDeCliente(herramientasDePrueba(m, ui))(filas ?? m.today(), {});
  return { m, ui, html };
};
