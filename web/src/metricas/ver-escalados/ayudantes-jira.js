import { tiemposDeEscalado } from './ayudantes-tiempos.js';

export const comparativaJira = (m, filas, elegidos) => {
  const opciones = m.group('vp', filas, true).filter((x) => x.k).map((x) => ({ k: x.k, label: m.DIMS.vp.label(x.k), n: x.n, rows: x.rows }));
  const on = (elegidos || []).filter((k) => opciones.some((o) => o.k === k));
  const mostrados = on.map((k) => opciones.find((o) => o.k === k)).map((o) => ({ k: o.k, label: o.label, times: tiemposDeEscalado(m, o.rows) }));
  return { options: opciones.map(({ k, label, n }) => ({ k, label, n })), picked: on, shown: mostrados, global: tiemposDeEscalado(m, filas) };
};

export const variacion = (v, base) => {
  if (v == null || !base) return null;
  const p = Math.round((v - base) / base * 100);
  return p === 0 ? { text: '0 %', cls: '' } : p > 0 ? { text: `+${p} %`, cls: 'mt-up' } : { text: `−${-p} %`, cls: 'mt-down' };
};
