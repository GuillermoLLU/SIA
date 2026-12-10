import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearCandado } from '../../compartido/candado.js';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { baseCaida, candadoConPin, configFalsa, sinSesion } from '../../compartido/pruebas/ayudantes.js';
import { NO_PINES } from '../../compartido/pruebas/constantes.js';
import { montar } from './ayudantes.js';

test('con PIN, echa el candado', async (t) => {
  const { candado } = candadoConPin('1234');
  assert.deepEqual(await pedir(await montar(t, candado), 'POST'), { status: 200, body: { locked: true } });
  assert.equal(candado.echado(), true);
});

for (const pin of ['0000', '9999']) {
  test(`sin PIN, elegirlo al bloquear lo guarda y echa el candado: ${pin}`, async (t) => {
    const candado = crearCandado(configFalsa());
    assert.deepEqual(await pedir(await montar(t, candado), 'POST', { key: pin }), { status: 200, body: { locked: true } });
    assert.equal(candado.echado(), true);
    assert.deepEqual(candado.probar(pin), { ok: true });
  });
}

test('con PIN, lo que llegue como PIN nuevo no cambia el que hay', async (t) => {
  const { candado } = candadoConPin('1234');
  await pedir(await montar(t, candado), 'POST', { key: '5678' });
  assert.deepEqual(candado.probar('1234'), { ok: true });
});

for (const cuerpo of [undefined, 'null']) {
  test(`sin PIN y sin elegirlo, no se puede bloquear: ${cuerpo}`, async (t) => {
    const candado = crearCandado(configFalsa());
    assert.deepEqual(await pedir(await montar(t, candado), 'POST', cuerpo), { status: 409, body: { error: 'Aún no hay PIN de bloqueo.', hasKey: false } });
    assert.equal(candado.echado(), false);
  });
}

for (const valor of NO_PINES.filter((v) => v !== undefined)) {
  test(`sin PIN, uno que no vale no se guarda ni bloquea: ${JSON.stringify(valor)}`, async (t) => {
    const candado = crearCandado(configFalsa());
    assert.deepEqual(await pedir(await montar(t, candado), 'POST', { key: valor }), { status: 400, body: { error: 'El PIN son 4 dígitos.' } });
    assert.equal(candado.tienePin(), false);
    assert.equal(candado.echado(), false);
  });
}

test('sin sesión no se bloquea', async (t) => {
  const { candado } = candadoConPin('1234');
  assert.deepEqual(await pedir(await montar(t, candado, sinSesion), 'POST'), { status: 401, body: { error: 'Inicia sesión.', auth: true } });
  assert.equal(candado.echado(), false);
});

test('si no se puede comprobar la sesión, no se bloquea', async (t) => {
  const { candado } = candadoConPin('1234');
  assert.deepEqual(await pedir(await montar(t, candado, baseCaida), 'POST'), { status: 503, body: { error: 'Sin conexión con la base de la instancia.' } });
  assert.equal(candado.echado(), false);
});

test('lo enviado que no es JSON se rechaza', async (t) => {
  const candado = crearCandado(configFalsa());
  assert.deepEqual(await pedir(await montar(t, candado), 'POST', '{roto'), { status: 400, body: { error: 'Lo enviado no es JSON válido.' } });
});

test('solo responde a POST', async (t) => {
  const { candado } = candadoConPin('1234');
  assert.deepEqual(await pedir(await montar(t, candado), 'GET'), { status: 404, body: { error: 'no encontrado' } });
  assert.equal(candado.echado(), false);
});
