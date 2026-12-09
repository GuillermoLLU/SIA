import { test } from 'node:test';
import assert from 'node:assert/strict';
import { celda } from '../ayudantes-celda.js';
import { cifrasDeSisu, turnoQueLaRecibe, turnosDelPeriodo } from '../ayudantes-cifras-sisu.js';
import { sinPersonasConUnaSola } from '../ayudantes-columnas.js';
import { escalaDelDia } from '../ayudantes-escala.js';
import { slaEnPorcentaje } from '../ayudantes-formato.js';
import { minutosDeTrabajo } from '../ayudantes-horario.js';
import { comparandoSistemas, soloSisu } from '../ayudantes-modo.js';
import { parteDeCadaLado } from '../ayudantes-partes.js';
import { finDelTurno, loQueSeQuedaEnSisu, trabajoEnSisu, turnoDeSisu, turnosDeSisuEn } from '../ayudantes-sisu.js';
import { porHora, porTipoDeTurno, quedaParaElSiguiente, relojSemanal } from '../ayudantes-turnos.js';
import { herramientasDeCelda, instante, modeloDeSisu, modeloDeTipos, modeloDeVista } from './ayudantes-calculos.js';
import { CARRY, CIFRAS, CIFRAS_AL_LIMITE, TRABAJO_DE_DOS_DIAS, COLUMNA_DE_PRUEBA, COLUMNAS_DE_PRUEBA, DIA, HORA, LADOS_CON_DOS_PERSONAS, LADOS_CON_UNA_PERSONA, MARCO, TRABAJO } from './constantes-calculos.js';

test('el turno de SISU que recibe lo que entra: mañana de 7 a 14, tarde de 14 a 22; fuera de turno, el siguiente (el fin de semana, el lunes)', () => {
  const m = modeloDeSisu([]);
  assert.deepEqual([[0, 9], [0, 14.5], [0, 21 + 59 / 60], [0, 22], [1, 3], [4, 23], [5, 12], [6, 20], [0, 7], [0, 6 + 59 / 60]].map(([d, h]) => turnoDeSisu(m, d * DIA + h * HORA)),
    [{ day: 0, k: 0, out: false }, { day: 0, k: 1, out: false }, { day: 0, k: 1, out: false }, { day: 1, k: 0, out: true }, { day: 1, k: 0, out: true }, { day: 7, k: 0, out: true }, { day: 7, k: 0, out: true }, { day: 7, k: 0, out: true }, { day: 0, k: 0, out: false }, { day: 0, k: 0, out: true }]);
});

test('cuándo acaba un turno de SISU y cuántos hay: uno de mañana y uno de tarde por día laborable', () => {
  const m = modeloDeSisu([]);
  assert.deepEqual([finDelTurno({ day: 0, k: 0 }), finDelTurno({ day: 1, k: 1 }), turnosDeSisuEn(m, 0, 7 * DIA), turnosDeSisuEn(m, 5 * DIA, 7 * DIA), turnosDeSisuEn(m, 0, 14 * DIA), turnosDeSisuEn(m, 10, 2 * DIA - 10)],
    [15 * HORA, DIA + 22 * HORA, [5, 5], [0, 0], [10, 10], [2, 2]]);
});

test('qué se queda para el turno siguiente en SISU: en su turno, en el siguiente (también tras la tarde del viernes, el lunes), más tarde o sin empezar', () => {
  assert.deepEqual(loQueSeQuedaEnSisu(modeloDeSisu(CARRY), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]), [[4, 2, 2, 1], [0, 1, 1, 0]]);
});

test('el trabajo de cada turno de SISU: las acciones de quien las hace, en el turno en que ocurren; lo abierto no cuenta como resuelto', () => {
  const w = trabajoEnSisu(modeloDeSisu(TRABAJO), [0, 1, 2, 3]);
  assert.deepEqual(w, [{ turns: 1, resolved: 2, active: 1, activeActions: 4, people: 1, perPerson: 4 }, { turns: 0, resolved: 0, active: 0, activeActions: 0, people: null, perPerson: null }]);
});

test('los minutos de trabajo de SISU: de lunes a viernes, de 7 a 22 h; nada si el final no va después del principio', () => {
  assert.deepEqual([minutosDeTrabajo(0, DIA, 1), minutosDeTrabajo(5 * DIA, 7 * DIA, 1), minutosDeTrabajo(8 * HORA, 9 * HORA, 1), minutosDeTrabajo(10, 10, 1), minutosDeTrabajo(4 * DIA + 21 * HORA, 7 * DIA + 8 * HORA, 1), minutosDeTrabajo(6 * HORA, 23 * HORA, 6)],
    [15 * HORA, 0, HORA, 0, 2 * HORA, 0]);
});

test('las cifras de lo que recibe un turno de SISU: por turno, empezadas y resueltas en su turno y las medias en su horario', () => {
  const m = modeloDeSisu(CIFRAS);
  assert.deepEqual([cifrasDeSisu(m, [0, 1, 2], 0, [5, 5]), cifrasDeSisu(m, [], 1, [0, 0]), turnosDelPeriodo(m), turnoQueLaRecibe(m, 1)],
    [{ n: 3, perTurn: 0.6, sla: 0.3, inShift: 2 / 3, resInShift: 0.5, ip: 90, avg: 450, resolved: 2 }, { n: 0, perTurn: null, sla: null, inShift: null, resInShift: null, ip: null, avg: null, resolved: 0 }, [5, 5], 0]);
});

test('por tipo de turno: lo que entra en cada uno, cuántas por turno y el trabajo hecho', () => {
  const por = porTipoDeTurno(modeloDeTipos(), [0, 1, 2, 3, 4, 5], [2, 4, 0, 1, 1, 1]);
  assert.deepEqual(por.map((x) => [x.n, x.perTurn, x.worked, x.resTurn, x.people, x.perPerson]), [[1, 0.5, 0, null, null, null], [2, 0.5, 1, 2, 1.5, 2], [1, null, 2, 2, 1.5, 2], [1, 1, 3, 2, 1.5, 2], [0, 0, 4, 2, 1.5, 2], [1, 1, 5, 2, 1.5, 2]]);
});

test('el día en 24 horas, el reloj semanal y qué se queda para el turno siguiente, sumando laborables y fin de semana', () => {
  const m = modeloDeTipos(), v = porHora(m, [0, 1, 2, 3], instante), { hh, max } = relojSemanal(m, [0, 1, 2, 3], instante);
  assert.deepEqual([v[9], v[23], v.reduce((a, b) => a + b, 0), hh[0][9], hh[2][23], max, relojSemanal(m, [3], instante).max, quedaParaElSiguiente(m, [[0, 1], [2]], [0, 1])],
    [2, 1, 3, 2, 1, 2, 1, [{ label: 'Mañana', k: 0, f: 'tu:0', v: [4, 3, 0, 2] }, { label: 'Mañana', k: 1, f: 'tu:0', v: [2, 3, 0, 0] }, { label: 'Tarde', k: 0, f: 'tu:1', v: [4, 5, 0, 2] }, { label: 'Tarde', k: 1, f: 'tu:1', v: [2, 5, 0, 0] }, { label: 'Noche', k: 0, f: 'tu:2', v: [4, 7, 0, 2] }, { label: 'Noche', k: 1, f: 'tu:2', v: [2, 7, 0, 0] }]]);
});

test('la escala del día: cada hora en el centro de su franja, con aire por encima, y las franjas de los turnos', () => {
  const { max, x, edge, y, band } = escalaDelDia([{ v: [0, 5] }, { v: [1, 0] }], MARCO);
  assert.deepEqual([Math.round(max * 100) / 100, Math.round(x(0) * 1000) / 1000, edge(0), edge(24), y(0), band(0, 12), escalaDelDia([{ v: [0] }], MARCO).max], [5.5, 11.667, 10, 90, 45, { x: 10, width: 40 }, 1.1]);
});

test('la parte de cada lado, el SLA en porcentaje, la celda de un lado o de los dos y sin personas activas con una persona sola', () => {
  assert.deepEqual([parteDeCadaLado([[1, 2, 3, 4], []], (i) => i > 2), slaEnPorcentaje({ sla: 0.5 }), slaEnPorcentaje({ sla: null }), celda(herramientasDeCelda(false), [{ n: 1 }, { n: 2 }], COLUMNA_DE_PRUEBA), celda(herramientasDeCelda(false), [{ n: 1 }, { n: 0 }], COLUMNA_DE_PRUEBA), celda(herramientasDeCelda(true), [{ n: 1 }, { n: 2 }], COLUMNA_DE_PRUEBA),
    sinPersonasConUnaSola({ S: { sides: LADOS_CON_UNA_PERSONA } }, COLUMNAS_DE_PRUEBA).length, sinPersonasConUnaSola({ S: { sides: LADOS_CON_DOS_PERSONAS } }, COLUMNAS_DE_PRUEBA).length],
  [[{ n: 4, v: 0.5 }, { n: 0, v: 0 }], '50 %', '—', '2 incidencias', '—', '1/2', 2, 3]);
});

test('qué vista toca: SISU frente a SGA, si se pide y no se comparan lados; solo SISU, con SISU elegido y nada más', () => {
  assert.deepEqual([comparandoSistemas({ ui: { ssCmp: true }, m: modeloDeVista(false) }), comparandoSistemas({ ui: { ssCmp: true }, m: modeloDeVista(true) }), comparandoSistemas({ ui: {}, m: modeloDeVista(false) }), soloSisu(modeloDeVista(false, [0])), soloSisu(modeloDeVista(false, [1])), soloSisu(modeloDeVista(false, [0, 1])), soloSisu(modeloDeVista(false))],
    [true, false, false, true, false, false, false]);
});

test('al límite: el trabajo de tres mañanas y una tarde, con quien llega justo a las acciones mínimas y lo resuelto en el minuto 0; y las cifras con una empezada al acabar su turno, otra en el minuto 0 y una reabierta', () => {
  const w = trabajoEnSisu(modeloDeSisu(TRABAJO_DE_DOS_DIAS), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]), m = modeloDeSisu(CIFRAS_AL_LIMITE);
  assert.deepEqual([w, cifrasDeSisu(m, [0, 1, 2], 0, [5, 5])], [
    [{ turns: 3, resolved: 4, active: 3, activeActions: 10, people: 1, perPerson: 10 / 3 }, { turns: 1, resolved: 0, active: 0, activeActions: 0, people: 0, perPerson: null }],
    { n: 3, perTurn: 0.6, sla: 0.3, inShift: 2 / 3, resInShift: 1, ip: 130, avg: 0, resolved: 1 }]);
});
