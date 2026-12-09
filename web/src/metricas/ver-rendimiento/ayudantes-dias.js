import { DIA } from '../compartido/constantes-tiempo.js';

export const diasDelPeriodo = (d0, d1) => (d1 > d0 ? Math.ceil(d1 / DIA) - Math.floor(d0 / DIA) : 0);

const esFinDeSemana = (dow0, d) => {
  const g = (((dow0 + d) % 7) + 7) % 7;
  return g === 0 || g === 6;
};

export const diasDeCadaTipo = (dow0, primero, n) => {
  const dias = [0, 0];
  for (let k = 0; k < n; k++) dias[esFinDeSemana(dow0, primero + k) ? 1 : 0]++;
  return dias;
};

export const entradasDeCadaTipo = (m, lista, dow0, primero, n) => {
  const entran = [0, 0];
  for (const i of lista) {
    const d = Math.floor(m.C.rep[i] / DIA);
    if (d >= primero && d < primero + n) entran[esFinDeSemana(dow0, d) ? 1 : 0]++;
  }
  return entran;
};
