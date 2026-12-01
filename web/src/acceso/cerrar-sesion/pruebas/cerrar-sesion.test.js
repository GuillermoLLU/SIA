import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { asentar } from '../../compartido/pruebas/ayudantes-dom.js';
import { sinRed } from '../../compartido/pruebas/ayudantes-red.js';
import { montar } from './ayudantes.js';
import { SALE } from './constantes.js';

test('cerrar sesión avisa al bridge con la sesión, la olvida aquí y recarga para volver a la puerta', async (t) => {
  const token = randomUUID();
  const { ventana, llamadas, recargas, boton } = montar(t, { rutas: SALE, guardar: (v) => v.localStorage.setItem('sia-auth', token) });
  boton.click();
  await asentar();
  assert.deepEqual(llamadas.map(({ clave, cabeceras }) => [clave, cabeceras['X-SIA-Auth']]), [['POST /api/auth/logout', token]]);
  assert.equal(ventana.localStorage.getItem('sia-auth'), null);
  assert.deepEqual(recargas, ['recarga']);
});

for (const [motivo, ruta] of [['sin bridge', sinRed], ['si el bridge falla', () => ({ status: 500, body: { error: 'x' } })]]) {
  test(`${motivo}, la sesión se olvida aquí igual y recarga`, async (t) => {
    const { ventana, recargas, boton } = montar(t, { rutas: { 'POST /api/auth/logout': ruta }, guardar: (v) => v.sessionStorage.setItem('sia-auth', randomUUID()) });
    boton.click();
    await asentar();
    assert.equal(ventana.sessionStorage.getItem('sia-auth'), null);
    assert.deepEqual(recargas, ['recarga']);
  });
}

test('pulsar varias veces seguidas cierra la sesión una sola vez', async (t) => {
  const pendiente = { acabar: null };
  const { llamadas, recargas, boton } = montar(t, { rutas: { 'POST /api/auth/logout': () => new Promise((acabar) => { pendiente.acabar = acabar; }) } });
  boton.click();
  await asentar();
  boton.click();
  boton.click();
  pendiente.acabar({ status: 200, body: { ok: true } });
  await asentar();
  assert.equal(llamadas.length, 1);
  assert.deepEqual(recargas, ['recarga']);
});
