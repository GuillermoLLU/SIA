import { test } from 'node:test';
import assert from 'node:assert/strict';
import { comparativaJira, variacion } from '../ayudantes-jira.js';
import { idmttrDelGrupo, tescDe, tiemposDeEscalado } from '../ayudantes-tiempos.js';
import { ABIERTAS_EN_REMEDY, CERRADA_CON_EL_JIRA_ABIERTO, JIRA_RESUELTO_DESPUES, PERIODO_CON_UNA_DE_ANTES, PROYECTOS, SIN_JIRA, TESC_AL_LIMITE, TODOS_LOS_PROYECTOS, TRES_ESCALADAS } from './constantes-calculos.js';

test('el IDMTTR de un grupo: el MTTR con ellas menos el MTTR sin ellas; las de fuera del periodo no lo mueven; sin MTTR que comparar, nada', () => {
  assert.deepEqual([[2], [1, 2], [4], [2, 4], [0, 1, 2]].map((l) => idmttrDelGrupo(PERIODO_CON_UNA_DE_ANTES, [0, 1, 2, 3], l)).concat(idmttrDelGrupo(PERIODO_CON_UNA_DE_ANTES, [], [1])),
    [150, 300, 0, 150, null, null]);
});

test('los tiempos de unas escaladas: THesc, Tesc y Tesc-r de las que los tienen, un ticket previo no cuenta, el total de todas; y sin ninguna, sin dato', () => {
  assert.deepEqual([tiemposDeEscalado(TRES_ESCALADAS, [0, 1, 2]), tiemposDeEscalado(TRES_ESCALADAS, [])], [
    { n: 3, the: { n: 1, avg: 60 }, tes: { n: 2, avg: 180 }, tsr: { n: 2, avg: 60 }, total: { n: 3, avg: (300 + 400 + 300) / 3 }, jiraOpen: 0 },
    { n: 0, the: { n: 0, avg: null }, tes: { n: 0, avg: null }, tsr: { n: 0, avg: null }, total: { n: 0, avg: null }, jiraOpen: 0 }]);
});

test('el Tesc: cerrada con su Jira abierto, hasta la resolución en Remedy; con el Jira resuelto después, también; abierta con el Jira sin resolver, hasta la última carga; sin Jira, sin dato', () => {
  const abiertas = tiemposDeEscalado(ABIERTAS_EN_REMEDY, [0, 1, 2]);
  assert.deepEqual([tiemposDeEscalado(CERRADA_CON_EL_JIRA_ABIERTO, [0, 1]).tes, tiemposDeEscalado(CERRADA_CON_EL_JIRA_ABIERTO, [0, 1]).jiraOpen, tescDe(JIRA_RESUELTO_DESPUES, 0),
    abiertas.total, abiertas.tes, abiertas.jiraOpen, tescDe(SIN_JIRA, 0)],
  [{ n: 1, avg: 50 }, 0, 240, { n: 3, avg: 800 }, { n: 2, avg: 440 }, 1, -1]);
});

test('la comparativa de proyectos: de partida, solo la media; lo elegido, si sigue; los tiempos de cada uno y de todos; sin proyecto, fuera', () => {
  const inicio = comparativaJira(PROYECTOS, TODOS_LOS_PROYECTOS, undefined), uno = comparativaJira(PROYECTOS, TODOS_LOS_PROYECTOS, [1]);
  assert.deepEqual([inicio.options, inicio.picked, inicio.shown, inicio.global.n, uno.shown.map((x) => [x.k, x.label, x.times.the.avg, x.times.tes.avg]), comparativaJira(PROYECTOS, TODOS_LOS_PROYECTOS, [4, 9]).picked, comparativaJira(PROYECTOS, TODOS_LOS_PROYECTOS, [9]).picked],
    [[{ k: 1, label: 'P1', n: 3 }, { k: 2, label: 'P2', n: 2 }, { k: 3, label: 'P3', n: 1 }, { k: 4, label: 'P4', n: 1 }], [], [], 7, [[1, 'P1', 10, null]], [4], []]);
});

test('cuánto se aparta de la media: más, en rojo con +; menos, en verde con −; lo que redondea a 0, sin color; sin uno de los dos, nada', () => {
  assert.deepEqual([variacion(83, 71), variacion(27, 71), variacion(71.2, 71), variacion(null, 71), variacion(10, null), variacion(10, 0), variacion(72, 71)],
    [{ text: '+17 %', cls: 'mt-up' }, { text: '−62 %', cls: 'mt-down' }, { text: '0 %', cls: '' }, null, null, null, { text: '+1 %', cls: 'mt-up' }]);
});

test('el Tesc al límite: Jira resuelto al instante, creado al abrir, creado tras la última carga, reabierta con su resolución, resuelta en el minuto 0, Jira más largo que la resolución, sin THesc y otras marcas que no son la del Jira abierto', () => {
  assert.deepEqual([[0, 1, 2, 3, 4, 5, 6, 7].map((i) => tescDe(TESC_AL_LIMITE, i)), tiemposDeEscalado(TESC_AL_LIMITE, [8]).jiraOpen], [[0, 1000, 0, 500, 0, 0, 100, -1], 0]);
});
