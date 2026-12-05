import { DE_CONTROL, MAX_MOTIVO } from './constantes.js';

export const enUnaLinea = (texto) => texto.replaceAll(DE_CONTROL, ' ').slice(0, MAX_MOTIVO);
