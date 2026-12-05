import { decimal, enPorcentaje, numero } from '../compartido/ayudantes-formato.js';
import { conUnDecimal } from './ayudantes-formato.js';
import { TODAS_LAS_PRIORIDADES } from './constantes.js';

export const COLUMNAS_DE_CALIDAD = [
  ['Trabajo', [['Reabiertas', (s) => (s.n ? s.reop : null), conUnDecimal, 'low', 'Volvieron de Resuelta a abierta.', 0],
    ['Devueltas a cola', (s) => (s.n ? s.bounce : null), conUnDecimal, 'low', 'Pasaron de En curso a Asignada.', 1]]],
  ['Registro', [['Cerradas sin En curso', (s) => s.noIpDone, conUnDecimal, 'low', 'De las cerradas, las que nunca pasaron por En curso.', 2],
    ['Escaladas sin Pendiente', (s) => s.escNoPend, conUnDecimal, 'low', 'De las cerradas con ticket de tercero, las que nunca pasaron a Pendiente.', 3],
    ['Sin tipología', (s) => (s.n ? s.noCat : null), conUnDecimal, 'low', 'Sin categorización 3 de Remedy.', 4],
    ['Título sin descripción', (s) => (s.n ? s.noDesc : null), conUnDecimal, 'low', 'El título no dice cuál es el problema.', 5],
    ['Sin texto de resolución', (s) => (s.done ? s.noRes : null), conUnDecimal, 'low', 'De las cerradas, las que no explican la solución.', 6]]],
];
export const SIN_DESCRIPCION = 5;
export const COLUMNAS_DE_REGISTRO = COLUMNAS_DE_CALIDAD[1][1].slice(0, 2).map((d) => d.slice(0, 5));
export const COLUMNA_DE_INCIDENCIAS = ['Incidencias', (s) => s.vol, (v, s) => (s.H > 1 ? decimal(v) : numero(v)), null, ''];
export const TODAS = ['Todas', (s) => s.sla, (v) => enPorcentaje(v), 'high', TODAS_LAS_PRIORIDADES];
