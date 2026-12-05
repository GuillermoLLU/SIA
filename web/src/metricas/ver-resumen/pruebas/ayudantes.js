import { crearPestanaResumen } from '../ver-resumen.js';
import { COLUMNAS, LADO, MES, NOMBRES, PRIORIDADES, UN_LADO } from './constantes.js';

const parte = (l, cumple) => (l.length ? l.filter(cumple).length / l.length : null);

const modeloDePrueba = ({ lados = UN_LADO, columnas = COLUMNAS, elegido = {}, periodo = [MES + 5000, 3 * MES - 6000], ultimo = 3, snap = 130000, lado = LADO } = {}) => {
  const filas = columnas.rep.map((_, i) => i), anchos = [];
  return {
    C: columnas, OPEN: columnas.ab, SNAP: snap, BASE: Date.UTC(2026, 0, 1), S: { d0: periodo[0], d1: periodo[1], f: elegido, sides: lados }, anchos,
    START_D: 0, END_D: 3 * MES, LASTM: ultimo, PRIOS: [1, 2, 3, 4], CRIT: 1,
    CMP: () => lados[1] !== null, CO: () => (lados[1] ? [0, 1] : [0]), bySide: (l) => [0, 1, 2].map((k) => l.filter((i) => lado[i] === k)), today: () => filas,
    stats: (l) => ({ sla: parte(l, (i) => columnas.pr[i] !== 2) }), monthAt: (minuto) => Math.floor(minuto / MES), minuteOf: (k) => k * MES, monthName: (k) => `mes ${k}`,
    widen: (l, dims, o) => { anchos.push(`${dims.join(',')}:${o.now}:${l.length}/${filas.filter(o.keep).length}`); return l; }, isSel: (dim, k) => !!elegido[dim]?.has(k), anySel: (dim) => !!elegido[dim]?.size,
    DIMS: { sit: { get: (i) => columnas.sit[i] }, ss: { get: (i) => columnas.ss[i], label: (k) => ['SISU', 'SGA'][k] }, tj: { get: (i) => columnas.tj[i] }, pr: { label: (k) => PRIORIDADES[k] } },
  };
};

const herramientasDePrueba = (m, ui) => ({
  m, ui,
  ch: {
    card: (titulo, cuerpo, o) => `<card «${titulo}» ${o.span} tip=«${o.tip}» go=${o.go?.tab}/${o.go?.label}>${cuerpo}</card>`,
    kpis: (...partes) => `<kpis>${partes.join('')}</kpis>`,
    kpiCo: (nombre, cifras, formato, o) => `<kpico «${nombre}» ${cifras.map((c) => `${formato(c)}·${o.val(c)}·${c.n}`).join(' ')} mejor=${o.better} tip=${o.tip} «${o.note}»>`,
    donut: (partes, [total, etiqueta], tamano) => `<donut ${partes.map((p) => `${p.cls}:${p.v}:${p.f}`).join(',')} ${total} ${etiqueta} ${tamano}>`,
  },
  name: (k) => NOMBRES[k],
  grid: (...partes) => `<grid>${partes.join('')}</grid>`,
  solved: (i) => m.C.res[i] >= 0,
  late: (i) => m.C.pr[i] === 1 && m.OPEN[i] === 1,
  old: (i) => m.SNAP - m.C.rep[i] > 50000,
  resAt: (i) => (m.C.res[i] >= 0 ? m.C.res[i] : null),
  table: (primera, cabeceras, filas) => `<tabla «${primera}» ${cabeceras.map(([l, a]) => `${l}/${a}`).join(';')}>${filas}</tabla>`,
});

export const pintar = (opciones = {}, ui = {}) => {
  const m = modeloDePrueba(opciones);
  return { m, html: crearPestanaResumen(herramientasDePrueba(m, ui))(opciones.filas ?? m.today()) };
};
