import { MESES } from '../compartido/constantes-formato.js';
import { DIA } from '../compartido/constantes-tiempo.js';

const claveDelTramo = (paso) => {
  if (paso === 'week') return (d) => Math.floor((Math.round(d.getTime() / 864e5) + 3) / 7);
  return paso === 'month' ? (d) => d.getUTCFullYear() * 12 + d.getUTCMonth() : null;
};

export const tramosDeDias = (m, n, paso, d0) => {
  const fecha = (k) => new Date(m.BASE + (d0 + k * DIA) * 6e4), clave = claveDelTramo(paso);
  if (!clave) return Array.from({ length: n }, (_, k) => ({ from: k, to: k }));
  const tramos = [];
  let anterior = null;
  for (let k = 0; k < n; k++) {
    const c = clave(fecha(k));
    if (c !== anterior) tramos.push({ from: k, to: k });
    else tramos[tramos.length - 1].to = k;
    anterior = c;
  }
  return tramos;
};

export const marcasDeTramos = (t, tramos, paso) => {
  const { m } = t;
  if (paso === 'day') return t.dayTicks(m, tramos.length);
  const cada = Math.ceil(tramos.length / 12), marcas = [];
  let anterior = -1;
  for (let k = (tramos.length - 1) % cada; k < tramos.length; k += cada) {
    const d = new Date(m.BASE + (m.S.d0 + tramos[k].from * DIA) * 6e4);
    const actual = paso === 'week' ? d.getUTCMonth() : d.getUTCFullYear();
    marcas.push(paso === 'week' ? { k, label: String(d.getUTCDate()), sub: actual !== anterior ? MESES[actual] : null } : { k, label: MESES[d.getUTCMonth()], sub: actual !== anterior ? String(actual) : null });
    anterior = actual;
  }
  return marcas;
};
