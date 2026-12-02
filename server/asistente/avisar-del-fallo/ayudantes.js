import { DE_SESION, IR_AL_LOGIN, MAX_DETALLE, PRINCIPIO, ULTIMAS } from './constantes.js';

export const hablaDeSesion = (texto) => DE_SESION.test(texto);

export const detalleDe = (texto) => [...texto.replace(IR_AL_LOGIN, '').trim()].slice(0, MAX_DETALLE).join('');

export const yaDicho = (piezas, texto) => piezas.slice(-ULTIMAS).some((pieza) => pieza.kind === 'text' && pieza.text.includes(texto.slice(0, PRINCIPIO)));
