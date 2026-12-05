import { MESES_DE_PRUEBA, NOMBRES_DE_MES } from './constantes.js';

export const herramientasDeMeses = () => {
  const t = { anchos: [] };
  return Object.assign(t, {
    wide: (filas, claves) => { t.anchos.push(claves); return filas; },
    m: { S: { from: 1, to: 3 }, LASTM: 3, MONTH: MESES_DE_PRUEBA, monthName: (k) => NOMBRES_DE_MES[k] },
    focusCls: (filtro) => `foco-${filtro}`,
  });
};
