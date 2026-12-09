import { MESES_DE_PRUEBA, NOMBRES_DE_MES } from './constantes.js';

export const herramientasDeMeses = () => {
  const t = { anchos: [] };
  return Object.assign(t, {
    m: { S: { from: 1, to: 3 }, LASTM: 3, MONTH: MESES_DE_PRUEBA, monthName: (k) => NOMBRES_DE_MES[k], widen: (filas, dimensiones) => { t.anchos.push(dimensiones); return filas; } },
    focusCls: (filtro) => `foco-${filtro}`,
  });
};
