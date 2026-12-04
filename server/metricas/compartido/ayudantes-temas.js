import { THEMES } from './constantes-temas.js';

export const themesOf = (text) => {
  let mask = 0;
  THEMES.forEach(([, rx], i) => { if (rx.test(text)) mask |= 1 << i; });
  return mask;
};
