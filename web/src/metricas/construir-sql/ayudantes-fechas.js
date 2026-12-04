import { MS_POR_MINUTO } from './constantes.js';

const dosCifras = (n) => String(n).padStart(2, '0');

export const fechaCorta = (ms) => {
  const d = new Date(ms);
  return `${dosCifras(d.getUTCDate())}/${dosCifras(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}`;
};

export const diaDe = (minuto, base) => new Date(base + minuto * MS_POR_MINUTO).toISOString().slice(0, 10);
