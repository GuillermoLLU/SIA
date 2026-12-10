import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pintar } from './ayudantes.js';
import { EMPRESAS, NINGUNA, NINGUNA_ABIERTA, NUEVE_PROYECTOS, POCO_TIEMPO_DE_JIRA, SIN_TIEMPOS_DE_JIRA, TODAS } from './constantes.js';
import * as S from './constantes-salidas.js';

test('del periodo, de un lado: el selector, las cifras, los proyectos Jira frente a la media, el desglose por proyecto, los malos escalados y la sábana', () => {
  const v = pintar();
  assert.deepEqual([v.html, v.sabana, v.pedidas, v.ui.jiraShown], S.SALIDA_DEL_PERIODO);
});

test('abiertas ahora, agrupado por módulo: lo abierto sea cual sea el periodo, con su antigüedad y su Tesc-r', () => {
  const v = pintar({}, { escNow: true, escBy: 'mo' });
  assert.deepEqual([v.html, v.sabana, v.pedidas, v.ui.jiraShown], S.SALIDA_ABIERTAS_POR_MODULO);
});

test('en Servicio y en Equipo, solo del periodo y sin el selector, aunque se viniera de lo abierto', () => {
  const v = pintar({}, { escNow: true, periodOnly: true });
  assert.deepEqual([v.html, v.sabana, v.pedidas, v.ui.jiraShown], S.SALIDA_SOLO_DEL_PERIODO);
});

test('comparando no compara: se ve solo el primer lado y lo dice', () => {
  const v = pintar({ lados: EMPRESAS });
  assert.deepEqual([v.html, v.sabana, v.pedidas, v.ui.jiraShown], S.SALIDA_COMPARANDO);
});

test('con proyectos elegidos: uno; dos, agrupado por centro; y ocho, el máximo, con los demás avisando', () => {
  const uno = pintar({}, { jiraPick: [1] }), dos = pintar({}, { jiraPick: [1, 2], escBy: 'ce', escNow: true }), ocho = pintar({ columnas: NUEVE_PROYECTOS, abiertas: NINGUNA_ABIERTA, filas: TODAS }, { jiraPick: [1, 2, 3, 4, 5, 6, 7, 8] });
  assert.deepEqual([uno, dos, ocho].map((v) => [v.html, v.sabana, v.pedidas, v.ui.jiraShown]), [S.SALIDA_UN_PROYECTO, S.SALIDA_DOS_PROYECTOS_POR_CENTRO, S.SALIDA_PROYECTOS_AL_MAXIMO]);
});

test('filtrado por las Sin Jira, del periodo y abiertas ahora', () => {
  const periodo = pintar({}, { escNoJira: true }), ahora = pintar({}, { escNoJira: true, escNow: true });
  assert.deepEqual([periodo, ahora].map((v) => [v.html, v.sabana, v.pedidas, v.ui.jiraShown]), [S.SALIDA_SIN_JIRA, S.SALIDA_SIN_JIRA_ABIERTAS]);
});

test('con un filtro de situación, del periodo lo avisa; con un cambio de equipo elegido, los demás apagados', () => {
  const situacion = pintar({ elegidos: { sit: true } }), cambio = pintar({ elegidos: { mb: 1 } });
  assert.deepEqual([situacion, cambio].map((v) => [v.html, v.sabana, v.pedidas, v.ui.jiraShown]), [S.SALIDA_CON_FILTRO_DE_SITUACION, S.SALIDA_UN_CAMBIO_ELEGIDO]);
});

test('sin nada: sin escaladas, sin proyectos, sin malos escalados y sin MTTR del periodo', () => {
  const v = pintar({ filas: NINGUNA, todas: NINGUNA });
  assert.deepEqual([v.html, v.sabana, v.pedidas, v.ui.jiraShown], S.SALIDA_SIN_NADA);
});

test('sin ningún tiempo de Jira ni de resolución: las barras y la media global, sin dato', () => {
  const v = pintar({ columnas: SIN_TIEMPOS_DE_JIRA });
  assert.deepEqual([v.html, v.sabana, v.pedidas, v.ui.jiraShown], S.SALIDA_SIN_TIEMPOS_DE_JIRA);
});

test('con un proyecto elegido sin THesc y una media global de menos de un minuto: la escala, la de la media', () => {
  const v = pintar({ columnas: POCO_TIEMPO_DE_JIRA }, { jiraPick: [3] });
  assert.deepEqual([v.html, v.sabana, v.pedidas, v.ui.jiraShown], S.SALIDA_POCO_TIEMPO_DE_JIRA);
});
