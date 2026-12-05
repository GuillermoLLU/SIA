import { CIFRAS, CIFRAS_CON_UNA, EN_ESPANOL, HORAS } from './constantes-formato.js';

export const numero = (n) => CIFRAS.format(Math.round(n));

export const decimal = (x) => CIFRAS_CON_UNA.format(x);

export const conRaya = (formato) => (v) => (v == null ? '—' : formato(v));

export const enPorcentaje = (x, decimales = 0) => `${decimales ? CIFRAS_CON_UNA.format(x * 100) : Math.round(x * 100)} %`;

const dias = (d) => `${d} ${d === 1 ? 'día' : 'días'}`;

const enDias = (m) => {
  let d = Math.floor(m / 1440);
  const resto = Math.round(m - d * 1440);
  if (resto < 60) return resto ? `${dias(d)} ${resto} min` : dias(d);
  let h = Math.round(resto / 60);
  if (h === 24) {
    d += 1;
    h = 0;
  }
  return h ? `${dias(d)} ${h} h` : dias(d);
};

export const duracion = (m) => {
  if (m == null) return '—';
  if (Math.round(m) < 60) return `${Math.round(m)} min`;
  if (m < 1410) return `${HORAS[m >= 600 ? 0 : 1].format(m / 60)} h`;
  return enDias(m);
};

const dosCifras = (n) => String(n).padStart(2, '0');

export const fechaCorta = (ms) => {
  const d = new Date(ms);
  return `${dosCifras(d.getUTCDate())}/${dosCifras(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}`;
};

export const enEspanol = (s) => EN_ESPANOL[s] || (s === '' ? '(sin dato)' : s);

export const comoTitulo = (s) => (s === '' ? '(sin dato)' : s.replace(/_/g, ' ').toLowerCase().replace(/^./, (c) => c.toUpperCase()));

export const duracionConSigno = (v) => {
  if (v == null) return '—';
  const texto = duracion(Math.abs(v));
  return texto === '0 min' ? texto : `${v > 0 ? '+' : '−'}${texto}`;
};
