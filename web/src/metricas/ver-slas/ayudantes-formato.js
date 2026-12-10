import { enPorcentaje } from '../compartido/ayudantes-formato.js';

export const conUnDecimal = (v) => enPorcentaje(v, 1);

export const slaEnPorcentaje = (s) => (s.sla == null ? '—' : enPorcentaje(s.sla));
