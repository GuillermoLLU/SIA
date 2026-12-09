import { enPorcentaje } from '../compartido/ayudantes-formato.js';

export const slaEnPorcentaje = (s) => (s.sla == null ? '—' : enPorcentaje(s.sla));
