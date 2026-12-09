import { enPorcentaje } from '../compartido/ayudantes-formato.js';

export const conUnDecimal = (v) => v.toLocaleString('es-ES', { maximumFractionDigits: 1 });

export const porcentajeConUnDecimal = (v) => enPorcentaje(v, 1);
