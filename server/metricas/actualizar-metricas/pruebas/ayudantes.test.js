import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hayQuePedir, lineaDelRegistro, siguiente } from '../ayudantes.js';
import { numero } from '../ayudantes-numero.js';
import { segundos } from '../ayudantes-segundos.js';
import { CANCELADA } from '../constantes.js';

test('hayQuePedir: lo que no se tiene, lo abierto, lo que no se sabe si cambió de equipo o de cuál a cuál, y lo de ITSMECOM sin equipo', () => {
  const resuelto = { found: 1, resolved: '2026-02-02', moves: 0, team: 'N2', hops: null };
  assert.equal(hayQuePedir(undefined, 'SGA-1'), true);
  assert.equal(hayQuePedir(resuelto, 'SGA-1'), false);
  assert.equal(hayQuePedir({ ...resuelto, resolved: '' }, 'SGA-1'), true);
  assert.equal(hayQuePedir({ ...resuelto, moves: null }, 'SGA-1'), true);
  assert.equal(hayQuePedir({ ...resuelto, moves: 2 }, 'SGA-1'), true);
  assert.equal(hayQuePedir({ ...resuelto, moves: 2, hops: '[]' }, 'SGA-1'), false);
  assert.deepEqual([hayQuePedir({ ...resuelto, team: null }, 'ITSMECOM-1'), hayQuePedir({ ...resuelto, team: null }, 'SGA-1')], [true, false]);
  assert.equal(hayQuePedir({ ...resuelto, found: 0, resolved: '' }, 'SGA-1'), false);
});

test('segundos y número, como se leen en español', () => {
  assert.deepEqual([segundos(0, 1500), segundos(1000, 1000), numero(12345)], ['1,5 s', '0,0 s', '12.345']);
});

test('la línea del registro: cada fase, lo traído, lo quitado y Jira (sus tickets o por qué no)', () => {
  const tiempos = { inicio: 0, conexion: 1000, consulta: 3000, guardado: 6000, fin: 10000 };
  const cuentas = { inserted: 1, updated: 2, unchanged: 3, kept: 4 };
  assert.equal(lineaDelRegistro({ tiempos, cuentas, quitadas: 5, delInforme: 12345, jira: { message: '', tickets: 7 } }),
    '[sia] métricas actualizadas en 10,0 s: conector 1,0 s · conexión y consulta 2,0 s · 10 incidencias de Snowflake (1 nuevas, 2 actualizadas, 5 quitadas por salir del grupo) en 3,0 s · informe de 12.345 incidencias y Jira en 4,0 s · 7 tickets de Jira');
  assert.match(lineaDelRegistro({ tiempos, cuentas, quitadas: 0, delInforme: 0, jira: { message: 'sin red', tickets: 0 } }), / · Jira: sin red$/);
});

test('siguiente: mientras no se cancele, el paso de las filas tal cual', async () => {
  const filas = { next: async () => ({ value: 1, done: false }), return: async () => ({ done: true }) };
  assert.deepEqual(await siguiente(filas, new Promise(() => {}), () => {}), { value: 1, done: false });
});

test('siguiente: al cancelar, cierra las filas y da el 409 de cancelado', async () => {
  const cerradas = [];
  const filas = { next: () => new Promise(() => {}), return: async () => { cerradas.push(true); return { done: true }; } };
  await assert.rejects(siguiente(filas, Promise.resolve(CANCELADA), () => {}), (e) => e.status === 409 && e.cancelled === true);
  assert.deepEqual(cerradas, [true]);
});
