import { fechaCorta } from './ayudantes-formato.js';
import { MS_POR_MINUTO } from './constantes-tiempo.js';

export const rangoEnPalabras = (m, [a, b]) => `${fechaCorta(m.BASE + a * MS_POR_MINUTO)} – ${fechaCorta(m.BASE + (b - 1) * MS_POR_MINUTO)}`;

export const periodoEnPalabras = (m) => rangoEnPalabras(m, [m.S.d0, m.S.d1]);
