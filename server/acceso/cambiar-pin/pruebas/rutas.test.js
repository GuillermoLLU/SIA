import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearCandado } from '../../compartido/candado.js';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { baseCaida, candadoConPin, configFalsa, sinSesion } from '../../compartido/pruebas/ayudantes.js';
import { NO_PINES } from '../../compartido/pruebas/constantes.js';
import { montar } from './ayudantes.js';
import { GUARDADO } from './constantes.js';

for (const pin of ['0000', '1234', '9999']) {
  test(`sin PIN, elegir uno lo guarda: ${pin}`, async (t) => {
    const candado = crearCandado(configFalsa());
    assert.deepEqual(await pedir(await montar(t, candado), 'PUT', { key: pin }), GUARDADO);
    assert.deepEqual(candado.probar(pin), { ok: true });
    assert.equal(candado.echado(), false);
  });
}

for (const valor of NO_PINES) {
  test(`un PIN nuevo que no vale no se guarda: ${JSON.stringify(valor)}`, async (t) => {
    const candado = crearCandado(configFalsa());
    assert.deepEqual(await pedir(await montar(t, candado), 'PUT', { key: valor }), { status: 400, body: { error: 'El PIN son 4 dígitos.' } });
    assert.equal(candado.tienePin(), false);
  });
}

test('un cuerpo nulo no pone ningún PIN', async (t) => {
  const candado = crearCandado(configFalsa());
  assert.deepEqual(await pedir(await montar(t, candado), 'PUT', 'null'), { status: 400, body: { error: 'El PIN son 4 dígitos.' } });
  assert.equal(candado.tienePin(), false);
});

test('con PIN, cambiarlo con el actual lo sustituye', async (t) => {
  const { candado } = candadoConPin('1234');
  assert.deepEqual(await pedir(await montar(t, candado), 'PUT', { key: '5678', current: '1234' }), GUARDADO);
  assert.deepEqual(candado.probar('5678'), { ok: true });
  assert.deepEqual(candado.probar('1234'), { ok: false });
});

for (const actual of ['4321', ...NO_PINES]) {
  test(`con PIN, sin el actual correcto no se cambia: ${JSON.stringify(actual)}`, async (t) => {
    const { candado } = candadoConPin('1234');
    assert.deepEqual(await pedir(await montar(t, candado), 'PUT', { key: '5678', current: actual }), { status: 403, body: { error: 'El PIN actual no es correcto.' } });
    assert.deepEqual(candado.probar('1234'), { ok: true });
  });
}

test('con el actual correcto y un PIN nuevo que no vale, no se cambia', async (t) => {
  const { candado } = candadoConPin('1234');
  assert.deepEqual(await pedir(await montar(t, candado), 'PUT', { key: '56', current: '1234' }), { status: 400, body: { error: 'El PIN son 4 dígitos.' } });
  assert.deepEqual(candado.probar('1234'), { ok: true });
});

test('cinco intentos con un actual equivocado frenan el cambio', async (t) => {
  const { candado } = candadoConPin('1234');
  const url = await montar(t, candado);
  for (let i = 0; i < 4; i += 1) await pedir(url, 'PUT', { key: '5678', current: '0000' });
  assert.deepEqual(await pedir(url, 'PUT', { key: '5678', current: '0000' }), { status: 429, body: { error: 'Demasiados intentos. Espera 30 s.', wait: 30 } });
  assert.deepEqual(await pedir(url, 'PUT', { key: '5678', current: '1234' }), { status: 429, body: { error: 'Demasiados intentos. Espera 30 s.', wait: 30 } });
});

test('con el candado echado no se cambia el PIN', async (t) => {
  const { candado } = candadoConPin('1234', { echado: true });
  assert.deepEqual(await pedir(await montar(t, candado), 'PUT', { key: '5678', current: '1234' }), { status: 423, body: { error: 'pantalla bloqueada', locked: true } });
});

test('sin sesión no se cambia el PIN', async (t) => {
  const candado = crearCandado(configFalsa());
  assert.deepEqual(await pedir(await montar(t, candado, sinSesion), 'PUT', { key: '1234' }), { status: 401, body: { error: 'Inicia sesión.', auth: true } });
  assert.equal(candado.tienePin(), false);
});

test('si no se puede comprobar la sesión, no se cambia el PIN', async (t) => {
  const candado = crearCandado(configFalsa());
  assert.deepEqual(await pedir(await montar(t, candado, baseCaida), 'PUT', { key: '1234' }), { status: 503, body: { error: 'Sin conexión con la base de la instancia.' } });
  assert.equal(candado.tienePin(), false);
});

test('lo enviado que no es JSON se rechaza', async (t) => {
  assert.deepEqual(await pedir(await montar(t, crearCandado(configFalsa())), 'PUT', '{roto'), { status: 400, body: { error: 'Lo enviado no es JSON válido.' } });
});

test('solo responde a PUT', async (t) => {
  assert.deepEqual(await pedir(await montar(t, crearCandado(configFalsa())), 'POST', { key: '1234' }), { status: 404, body: { error: 'no encontrado' } });
});
