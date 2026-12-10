import { DIA } from '../compartido/constantes-tiempo.js';
import { diasDeCadaTipo, diasDelPeriodo, entradasDeCadaTipo } from './ayudantes-dias.js';

const porDia = (entran, dias) => (dias ? entran / dias : null);

export const mediasDeLaSemana = (m, lista, d0, d1) => {
  const primero = Math.floor(d0 / DIA), n = diasDelPeriodo(d0, d1), dow0 = new Date(m.BASE).getUTCDay();
  const dias = diasDeCadaTipo(dow0, primero, n), entran = entradasDeCadaTipo(m, lista, dow0, primero, n);
  return { weekday: porDia(entran[0], dias[0]), weekend: porDia(entran[1], dias[1]) };
};
