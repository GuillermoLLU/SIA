import { DIA } from '../compartido/constantes-tiempo.js';
import { ABRE_EN_EL_ANO, DESDE_EL_ANO, MS_POR_DIA, MS_POR_MINUTO } from './constantes.js';

export const modeloDelCalendario = () => {
  const ahora = new Date();
  const BASE = Date.UTC(DESDE_EL_ANO, 0, 1);
  const END_D = (Math.floor((ahora.getTime() - BASE) / MS_POR_DIA) + 1) * DIA;
  const minuteOf = (k) => (Date.UTC(DESDE_EL_ANO, k, 1) - BASE) / MS_POR_MINUTO;
  const monthAt = (min) => {
    const t = new Date(BASE + min * MS_POR_MINUTO);
    return (t.getUTCFullYear() - DESDE_EL_ANO) * 12 + t.getUTCMonth();
  };
  const modelo = {
    BASE, MIN_D: 0, END_D, LASTM: monthAt(END_D - 1), minuteOf, monthAt,
    data: { meta: { start: DESDE_EL_ANO } },
    S: { d0: minuteOf((ABRE_EN_EL_ANO - DESDE_EL_ANO) * 12), d1: END_D },
    setPeriod: (a, b) => {
      modelo.S.d0 = Math.max(modelo.MIN_D, Math.min(a, modelo.END_D - DIA));
      modelo.S.d1 = Math.min(modelo.END_D, Math.max(b, modelo.S.d0 + DIA));
    },
  };
  return modelo;
};
