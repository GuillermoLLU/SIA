import { fechaCorta } from './ayudantes-formato.js';
import { MS_POR_MINUTO } from './constantes-tiempo.js';

export const periodoEnPalabras = (m) => `${fechaCorta(m.BASE + m.S.d0 * MS_POR_MINUTO)} – ${fechaCorta(m.BASE + (m.S.d1 - 1) * MS_POR_MINUTO)}`;
