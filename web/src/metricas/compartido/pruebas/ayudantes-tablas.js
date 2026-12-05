import { MESES_DE_PRUEBA } from './constantes.js';

export const herramientasDeMeses = () => {
  const t = { anchos: [] };
  return Object.assign(t, {
    wide: (filas, claves) => { t.anchos.push(claves); return filas; },
    monthRows: () => [['ene', (i) => MESES_DE_PRUEBA[i] === 1, 'month:1'], ['feb', (i) => MESES_DE_PRUEBA[i] === 2, 'month:2'], ['mar*', (i) => MESES_DE_PRUEBA[i] === 3, 'month:3']],
    focusCls: (filtro) => `foco-${filtro}`,
  });
};
