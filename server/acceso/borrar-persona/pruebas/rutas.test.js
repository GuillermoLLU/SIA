import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { caidaDeLaBase } from '../../compartido/pruebas/ayudantes.js';
import { QUIEN } from '../../../shared/pruebas/constantes.js';
import { montarBorrado } from './ayudantes.js';
import { ID } from './constantes.js';

test('quita primero sus claves de las bases y después borra a la persona', async (t) => {
  const { url, llamadas } = await montarBorrado(t);
  assert.deepEqual(await pedir(`${url}/${ID}`, 'DELETE'), { status: 200, body: { ok: true } });
  assert.deepEqual(llamadas, [['claves', QUIEN.accessToken, ID, { drop: true }], [QUIEN.accessToken, 'sia-users delete', { action: 'delete', id: ID }]]);
});

for (const id of ['x', '1234', `${ID}x`]) {
  test(`un id que no es de persona da 404 sin tocar nada: ${id}`, async (t) => {
    const { url, llamadas } = await montarBorrado(t);
    assert.deepEqual(await pedir(`${url}/${id}`, 'DELETE'), { status: 404, body: { error: 'Ese usuario no existe.' } });
    assert.deepEqual(llamadas, []);
  });
}

test('lo que rechaza la función llega con su estado y su motivo; si no responde, 503', async (t) => {
  const propio = Object.assign(new Error('No puedes borrar tu propio usuario.'), { status: 403 });
  const { url } = await montarBorrado(t, { 'sia-users delete': propio });
  assert.deepEqual(await pedir(`${url}/${ID}`, 'DELETE'), { status: 403, body: { error: propio.message } });
  const caida = await montarBorrado(t, { 'sia-users delete': caidaDeLaBase() });
  assert.equal((await pedir(`${caida.url}/${ID}`, 'DELETE')).status, 503);
});
