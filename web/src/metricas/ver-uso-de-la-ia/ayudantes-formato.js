import { decimal, enPorcentaje, numero } from '../compartido/ayudantes-formato.js';

export const conUnDecimal = (v) => enPorcentaje(v, 1);

export const porVolumen = (v, x) => (x.H > 1 ? decimal(v) : numero(v));
