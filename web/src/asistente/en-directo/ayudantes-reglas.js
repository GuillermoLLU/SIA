import { PENSANDO, PENSANDO_MS } from './constantes.js';

export const loQueSeVe = ({ trabajando, dicho, escrito, pensoEn, preguntando }, ahora) => {
  const piensa = ahora - pensoEn < PENSANDO_MS;
  return {
    ocupado: (trabajando || piensa) && !preguntando && !escrito,
    etiqueta: piensa ? PENSANDO : dicho,
    sePuedeParar: (trabajando || Boolean(escrito)) && !preguntando,
  };
};

export const yaResponde = (piezas) => piezas.some(({ kind }) => kind === 'text' || kind === 'tool');
