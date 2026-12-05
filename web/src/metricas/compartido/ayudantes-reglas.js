import { MINIMO_PARA_VARIAR, PEOR, VARIACION_PLANA } from './constantes-reglas.js';

const frente = (a, b, alto) => {
  if (a === b) return '';
  return (a > b) === alto ? 'good' : 'bad';
};

const direccion = (v, antes) => {
  if (v == null || antes == null) return null;
  if (v > antes) return 'up';
  return v < antes ? 'down' : 'eq';
};

const colorDeLaCifra = (v, { better, target, ref }) => {
  if (v == null) return '';
  if (target != null) return frente(v, target, false);
  return ref != null && better ? frente(v, ref, better === 'high') : '';
};

const colorDeLaFlecha = (dir, better) => {
  if (!better || !dir || dir === 'eq') return '';
  return (dir === 'up') === (better === 'high') ? 'good' : 'bad';
};

export const tendenciaDelMes = (v, antes, { better, target, ref }) => {
  const dir = direccion(v, antes);
  return { dir, cls: colorDeLaFlecha(dir, better), value: colorDeLaCifra(v, { better, target, ref }) };
};

export const claramentePeor = (v, w, better) => {
  if (!better || v == null || w == null) return false;
  return (better === 'low' ? v > w * (1 + PEOR) : v < w * (1 - PEOR)) && (w > 1 || Math.abs(v - w) >= 0.01);
};

export const variacion = ({ now, prev }) => {
  if (prev < MINIMO_PARA_VARIAR && now < MINIMO_PARA_VARIAR) return null;
  const d = prev ? (now - prev) / prev : 1;
  if (d > VARIACION_PLANA) return { d, dir: 'up' };
  return { d, dir: d < -VARIACION_PLANA ? 'down' : 'flat' };
};

export const intensidad = (v, max) => (v ? Math.round(6 + (94 * v) / max) : 0);

export const intensidadSuave = (v, max) => (v ? Math.round(8 + 92 * Math.pow(v / max, 0.6)) : 0);

export const vaFueraDePlazo = (abierta, empezada, sla, edad) => Boolean(abierta) && empezada < 0 && sla >= 0 && edad > sla;
