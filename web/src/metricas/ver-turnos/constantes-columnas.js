import { conRaya, decimal, duracion, enPorcentaje, numero } from '../compartido/ayudantes-formato.js';
import { slaEnPorcentaje } from './ayudantes-formato.js';
import { EN_SU_HORARIO, MINIMO_DE_ACCIONES, PERSONAS_ACTIVAS, RELOJES } from './constantes.js';

const RESTO_DEL_TRABAJO = [
  ['Resueltas por turno', (s) => conRaya(decimal)(s.resTurn), (s) => s.resTurn, 'high', 'Incidencias resueltas en cada turno con actividad, de media.'],
  [PERSONAS_ACTIVAS, (s) => conRaya(decimal)(s.people), (s) => s.people, null, `Personas que hacen al menos ${MINIMO_DE_ACCIONES} acciones (empezar o resolver) en el turno, de media. Cuenta al responsable actual de cada incidencia.`],
  ['Acciones por persona', (s) => conRaya(decimal)(s.perPerson), (s) => s.perPerson, null, 'Incidencias empezadas o resueltas por cada persona activa y turno, de media.'],
];

export const COLUMNAS_DE_24_HORAS = [
  ['Entran', (s) => numero(s.n), (s) => s.n],
  ['Entran por turno', (s) => conRaya(decimal)(s.perTurn), (s) => s.perTurn, null, 'Media de incidencias que entran en cada turno de este tipo del periodo.'],
  ['Empezadas dentro del SLA', slaEnPorcentaje, (s) => s.sla, 'high'],
  ['Empezadas en su turno', (s) => conRaya(enPorcentaje)(s.inShift), (s) => s.inShift, 'high', 'De las que se empezaron, las que pasaron a En curso en el mismo turno en que entraron.'],
  ['Resueltas en su turno', (s) => conRaya(enPorcentaje)(s.resInShift), (s) => s.resInShift, 'high', 'De las resueltas, las que se resolvieron en el mismo turno en que entraron.'],
  ['Media hasta En curso', (s) => duracion(s.ip), (s) => s.ip, 'low'],
  ['Media de resolución', (s) => (s.resolved ? duracion(s.avg) : '—'), (s) => (s.resolved ? s.avg : null), 'low', 'De las resueltas, de la apertura a la resolución.'],
  ['Turnos con actividad', (s) => numero(s.worked), (s) => s.worked, null, 'Turnos de este tipo en que se empezó o resolvió alguna incidencia.'],
  ...RESTO_DEL_TRABAJO,
];

export const COLUMNAS_DE_SISU = [
  ['Entran', (s) => numero(s.n), (s) => s.n, null, 'Las que recibe el turno: las que entran en él y, en la mañana, las de fuera de turno (de noche y el fin de semana).'],
  ['Entran por turno', (s) => conRaya(decimal)(s.perTurn), (s) => s.perTurn, null, 'Media de las que recibe cada turno de este tipo, de lunes a viernes: con lo de fuera de turno, que pasa a la mañana siguiente (lo del fin de semana, a la del lunes).'],
  ['Empezadas dentro del SLA', slaEnPorcentaje, (s) => s.sla, 'high'],
  ['Empezadas en su turno', (s) => conRaya(enPorcentaje)(s.inShift), (s) => s.inShift, 'high', 'De las que se empezaron, las que pasaron a En curso antes de que acabara el turno que las recibió (la mañana, a las 15 h; la tarde, a las 22 h).'],
  ['Resueltas en su turno', (s) => conRaya(enPorcentaje)(s.resInShift), (s) => s.resInShift, 'high', 'De las resueltas, las que se resolvieron antes de que acabara el turno que las recibió.'],
  ['Media hasta En curso', (s) => conRaya(duracion)(s.ip), (s) => s.ip, 'low', `De la apertura al primer paso a En curso. ${EN_SU_HORARIO}`],
  ['Media de resolución', (s) => conRaya(duracion)(s.avg), (s) => s.avg, 'low', `De las resueltas, de la apertura a la resolución. ${EN_SU_HORARIO}`],
  ['Turnos con actividad', (s) => numero(s.worked), (s) => s.worked, null, 'Turnos de este tipo en que se empezó o resolvió alguna incidencia (lo hecho fuera de turno, en el siguiente).'],
  ...RESTO_DEL_TRABAJO,
];

export const COLUMNAS_DE_LA_COMPARACION = [
  ['Entran', (s) => numero(s.n), 'Las que recibe el turno, entre semana.'],
  ['Entran por turno', (s) => conRaya(decimal)(s.perTurn), 'Media de las que recibe cada turno de este tipo, de lunes a viernes.'],
  ['Empezadas dentro del SLA', slaEnPorcentaje, ''],
  ['Empezadas en su turno', (s) => conRaya(enPorcentaje)(s.inShift), 'De las que se empezaron, las que pasaron a En curso en el turno que las recibió.'],
  ['Resueltas en su turno', (s) => conRaya(enPorcentaje)(s.resInShift), 'De las resueltas, las que se resolvieron en el turno que las recibió.'],
  ['Media hasta En curso', (s) => conRaya(duracion)(s.ip), RELOJES],
  ['Media de resolución', (s) => (s.resolved ? duracion(s.avg) : '—'), RELOJES],
];
