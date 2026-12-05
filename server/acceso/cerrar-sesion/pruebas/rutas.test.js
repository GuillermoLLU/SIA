import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { conToken } from '../../compartido/pruebas/ayudantes.js';
import { montarSalida } from './ayudantes.js';

test('cierra la sesión en la base y aquí, y suelta lo cargado', async (t) => {
  const { url, token, autenticacion, plataforma, salidas, config } = await montarSalida(t);
  assert.deepEqual(await pedir(url, 'POST', undefined, conToken(token)), { status: 200, body: { ok: true } });
  assert.equal(plataforma.llamadas.at(-1), 'signOut');
  assert.deepEqual(config.actual().sessions, []);
  assert.equal(await autenticacion.context(token), null);
  assert.deepEqual(salidas, ['salida']);
});

for (const cabeceras of [{}, conToken('otro')]) {
  test(`sin una sesión viva, también suelta lo cargado: ${JSON.stringify(cabeceras)}`, async (t) => {
    const { url, salidas } = await montarSalida(t);
    assert.deepEqual(await pedir(url, 'POST', undefined, cabeceras), { status: 200, body: { ok: true } });
    assert.deepEqual(salidas, ['salida']);
  });
}

test('si soltar lo cargado falla, se dice', async (t) => {
  const { url, token } = await montarSalida(t, async () => { throw Object.assign(new Error('No se pudo soltar la base.'), { status: 503 }); });
  assert.deepEqual(await pedir(url, 'POST', undefined, conToken(token)), { status: 503, body: { error: 'No se pudo soltar la base.' } });
});

test('solo responde a POST', async (t) => {
  const { url, token, autenticacion } = await montarSalida(t);
  assert.deepEqual(await pedir(url, 'GET', undefined, conToken(token)), { status: 404, body: { error: 'no encontrado' } });
  assert.ok(await autenticacion.context(token));
});
