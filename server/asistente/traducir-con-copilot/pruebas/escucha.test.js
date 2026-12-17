import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SIN_MOTIVO } from '../constantes.js';
import { crearEscucha } from '../escucha.js';
import { eventoDeLaSesion } from './ayudantes.js';

test('al quedarse quieta la sesión, da lo último que dijo Copilot', async () => {
  const escucha = crearEscucha();
  escucha.alAvisar(eventoDeLaSesion('assistant.message', { content: 'uno' }));
  escucha.alAvisar(eventoDeLaSesion('assistant.message', { content: 'dos' }));
  escucha.alAvisar(eventoDeLaSesion('session.idle', {}));
  assert.equal(await escucha.dicho, 'dos');
});

test('sin decir nada, o con un mensaje sin texto, da vacío', async () => {
  const callada = crearEscucha();
  callada.alAvisar(eventoDeLaSesion('session.idle', {}));
  const sinTexto = crearEscucha();
  sinTexto.alAvisar(eventoDeLaSesion('assistant.message', { content: null }));
  sinTexto.alAvisar(eventoDeLaSesion('session.idle', {}));
  assert.deepEqual([await callada.dicho, await sinTexto.dicho], ['', '']);
});

test('lo que no es un evento de la sesión, u otro evento, no cambia nada', async () => {
  const escucha = crearEscucha();
  escucha.alAvisar({ method: 'otro', params: {} });
  escucha.alAvisar(eventoDeLaSesion('tool.execution_start', { content: 'no' }));
  escucha.alAvisar(eventoDeLaSesion('assistant.message', { content: 'sí' }));
  escucha.alAvisar(eventoDeLaSesion('session.idle', {}));
  assert.equal(await escucha.dicho, 'sí');
});

test('un error de la sesión falla con su mensaje o, sin él, con el genérico', async () => {
  const con = crearEscucha();
  con.alAvisar(eventoDeLaSesion('session.error', { message: 'cupo agotado' }));
  const sin = crearEscucha();
  sin.alAvisar(eventoDeLaSesion('session.error', {}));
  await assert.rejects(con.dicho, { message: 'cupo agotado' });
  await assert.rejects(sin.dicho, { message: SIN_MOTIVO });
});

test('cortarla falla con el motivo que se le dé, aunque nadie la espere todavía', async () => {
  const escucha = crearEscucha();
  escucha.cortar(new Error('cerrado'));
  await new Promise(setImmediate);
  await assert.rejects(escucha.dicho, { message: 'cerrado' });
});
