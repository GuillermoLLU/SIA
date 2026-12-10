import { duracion, enPorcentaje, numero } from '../compartido/ayudantes-formato.js';
import { conUnDecimal } from './ayudantes-formato.js';

export const SEGUN_COMO_SALE = [['Volumen', [['Resueltas', (x) => x.resolved, numero, null, '']]], ['Resolución', [['Media', (x) => (x.resolved ? x.avg : null), duracion, 'low', 'De la apertura a la resolución.'], ['En < 24 h', (x) => (x.resolved ? x.d1 : null), (v) => enPorcentaje(v), 'high', '']]],
    ['Después', [['Reabiertas', (x) => (x.n ? x.reop : null), conUnDecimal, 'low', 'Volvieron de Resuelta a abierta.'], ['Escaladas', (x) => (x.n ? x.vend : null), (v) => enPorcentaje(v), null, 'Han estado en Pendiente de un tercero.']]]];
