import { test } from 'node:test';
import assert from 'node:assert/strict';
import { detalleDe, hablaDeSesion, yaDicho } from '../ayudantes.js';

for (const texto of ['Not logged in · Please run /login', 'authentication_failed', 'Authentication failed', 'authentication required', 'error 401', 'status: 401', 'HTTP/1.1 401 Unauthorized', 'code=401', 'error            401', 'unauthorised', 'Unauthorized', 'invalid api key', 'invalid credentials', 'token has expired', 'token is expired', 'token expired', 'token revoked', 'token is revoked', 'log in again', 'login again', 'Sign in again', 'signin again']) {
  test(`«${texto}» habla de la sesión`, () => assert.equal(hablaDeSesion(texto), true));
}

for (const texto of ['', 'Sin cupo', 'error 4010', 'error             401', '401', 'authentication', 'token', 'invalid key', 'run login', 'sign up again']) {
  test(`«${texto}» no habla de la sesión`, () => assert.equal(hablaDeSesion(texto), false));
}

for (const [texto, detalle] of [
  ['Not logged in · Please run /login', 'Not logged in'],
  ['Not logged in. run /login now', 'Not logged in'],
  ['Not logged in - RUN /LOGIN', 'Not logged in'],
  ['Not logged in: please run /login', 'Not logged in'],
  ['Not logged in: please run /login\nmás', 'Not logged in: please run /login\nmás'],
  ['please run /login', ''],
  ['  Sin cupo  ', 'Sin cupo'],
  ['', ''],
  ['x'.repeat(200), 'x'.repeat(200)],
  ['x'.repeat(201), 'x'.repeat(200)],
  ['😀'.repeat(201), '😀'.repeat(200)],
]) {
  test(`el detalle de «${texto.slice(0, 40)}» (${texto.length})`, () => assert.equal(detalleDe(texto), detalle));
}

for (const [caso, piezas, texto, dicho] of [
  ['la última', [{ kind: 'text', text: 'API: Sin cupo' }], 'Sin cupo', true],
  ['en medio', [{ kind: 'text', text: 'API: Sin cupo hoy' }], 'Sin cupo', true],
  ['la tercera por el final', [{ kind: 'text', text: 'Sin cupo' }, { kind: 'user', text: 'a' }, { kind: 'user', text: 'b' }], 'Sin cupo', true],
  ['la cuarta por el final', [{ kind: 'text', text: 'Sin cupo' }, { kind: 'user', text: 'a' }, { kind: 'user', text: 'b' }, { kind: 'user', text: 'c' }], 'Sin cupo', false],
  ['lo dijo la persona', [{ kind: 'user', text: 'Sin cupo' }], 'Sin cupo', false],
  ['otra cosa', [{ kind: 'text', text: 'Hola' }], 'Sin cupo', false],
  ['no hay piezas', [], 'Sin cupo', false],
  ['cuentan 60 letras', [{ kind: 'text', text: 'x'.repeat(60) }], `${'x'.repeat(60)}y`, true],
  ['la 60 es otra', [{ kind: 'text', text: 'x'.repeat(59) }], `${'x'.repeat(60)}y`, false],
]) {
  test(`ya dicho: ${caso}`, () => assert.equal(yaDicho(piezas, texto), dicho));
}
