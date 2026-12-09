import test from 'node:test';
import assert from 'node:assert/strict';
import { enHoraDeMadrid, explicar, respuestaMala } from './jira-rest.js';

test('enHoraDeMadrid: la hora de Jira, en hora de Madrid y sin zona, como las de Remedy', () => {
  assert.equal(enHoraDeMadrid('2026-02-03T10:15:30.000+0100'), '2026-02-03 10:15:30');
  assert.equal(enHoraDeMadrid('2026-07-03T08:00:00.000+0000'), '2026-07-03 10:00:00');
  assert.deepEqual([enHoraDeMadrid(null), enHoraDeMadrid('no es fecha')], ['', '']);
});

test('explicar: el token rechazado, sin llegar a Jira y lo demás, siempre 503', () => {
  assert.match(explicar({ status: 403 }).message, /rechazado el token/);
  assert.match(explicar({ status: 401 }).message, /rechazado el token/);
  assert.match(explicar({ message: 'fetch failed', cause: { code: 'ECONNREFUSED' } }).message, /No se llega a Jira/);
  assert.equal(explicar({ message: 'raro' }).message, 'Jira: raro');
  assert.equal(explicar({}).message, 'Jira: error desconocido');
  assert.equal(explicar({ status: 403 }).status, 503);
});

test('respuestaMala: el estado de la respuesta, en el error', () => {
  const error = respuestaMala({ status: 502 });
  assert.deepEqual([error.message, error.status], ['HTTP 502', 502]);
});
