import { MANY } from './constantes-sesiones.js';

export const turnsOf = (hours, actions) => {
  if (hours > 12) return Math.round(hours / 8);
  if (hours >= 3 || actions >= MANY) return 1;
  return Math.max(hours, 0.5) / 8;
};
