import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { candadoConPin } from '../../compartido/pruebas/ayudantes.js';
import { NO_PINES } from '../../compartido/pruebas/constantes.js';
import { montar } from './ayudantes.js';

for (const pin of ['0000', '9999']) {
  test(`con el PIN correcto se quita el candado: ${pin}`, async (t) => {
    const { candado } = candadoConPin(pin, { echado: true });
    assert.deepEqual(await pedir(await montar(t, candado), 'POST', { key: pin }), { status: 200, body: { locked: false } });
    assert.equal(candado.echado(), false);
  });
}

for (const valor of ['4321', ...NO_PINES]) {
  test(`con otro PIN sigue echado: ${JSON.stringify(valor)}`, async (t) => {
    const { candado } = candadoConPin('1234', { echado: true });
    assert.deepEqual(await pedir(await montar(t, candado), 'POST', { key: valor }), { status: 403, body: { error: 'PIN incorrecto.' } });
    assert.equal(candado.echado(), true);
  });
}

test('un cuerpo nulo no quita el candado', async (t) => {
  const { candado } = candadoConPin('1234', { echado: true });
  assert.deepEqual(await pedir(await montar(t, candado), 'POST', 'null'), { status: 403, body: { error: 'PIN incorrecto.' } });
  assert.equal(candado.echado(), true);
});

test('sin candado echado no hay nada que quitar', async (t) => {
  const { candado } = candadoConPin('1234');
  assert.deepEqual(await pedir(await montar(t, candado), 'POST'), { status: 200, body: { locked: false } });
});

test('cinco PIN equivocados frenan la puerta, también para el correcto', async (t) => {
  const { candado } = candadoConPin('1234', { echado: true });
  const url = await montar(t, candado);
  for (let i = 0; i < 4; i += 1) await pedir(url, 'POST', { key: '0000' });
  assert.deepEqual(await pedir(url, 'POST', { key: '0000' }), { status: 429, body: { error: 'Demasiados intentos. Espera 30 s.', wait: 30 } });
  assert.deepEqual(await pedir(url, 'POST', { key: '1234' }), { status: 429, body: { error: 'Demasiados intentos. Espera 30 s.', wait: 30 } });
  assert.equal(candado.echado(), true);
});

test('lo enviado que no es JSON se rechaza', async (t) => {
  const { candado } = candadoConPin('1234', { echado: true });
  assert.deepEqual(await pedir(await montar(t, candado), 'POST', '{roto'), { status: 400, body: { error: 'Lo enviado no es JSON válido.' } });
  assert.equal(candado.echado(), true);
});

test('solo responde a POST', async (t) => {
  const { candado } = candadoConPin('1234', { echado: true });
  assert.deepEqual(await pedir(await montar(t, candado), 'GET'), { status: 404, body: { error: 'no encontrado' } });
});
