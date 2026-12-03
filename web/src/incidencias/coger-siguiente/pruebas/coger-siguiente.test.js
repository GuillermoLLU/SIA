import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { NO_QUEDA } from '../constantes.js';
import { clicar, montar } from './ayudantes.js';
import { CON_CINCO } from './constantes.js';

test('coger la siguiente apaga el botón, la coge, pone la mesa al día y la abre', async (t) => {
  let soltar;
  const pendiente = new Promise((listo) => { soltar = listo; });
  const m = montar(t, { rutas: { 'POST /api/issues/next': () => pendiente.then(() => ({ status: 200, body: { id: 'INC7' } })) } });
  await clicar(m.boton());
  assert.deepEqual([m.boton().disabled, m.llamadas.map(({ clave, cuerpo }) => [clave, cuerpo]), m.sucesos], [true, [['POST /api/issues/next', {}]], []]);
  soltar();
  await clicar(m.raiz.querySelector(conMarca('fuera')));
  assert.deepEqual(m.sucesos, [['al día'], ['abierta', 'INC7']]);
});

test('si no queda ninguna, pone la mesa al día y lo avisa', async (t) => {
  const m = montar(t, { rutas: { 'POST /api/issues/next': () => ({ status: 200, body: { id: null } }) } });
  await clicar(m.boton());
  assert.deepEqual(m.sucesos, [['al día'], ['aviso', NO_QUEDA]]);
});

test('si el bridge no la deja coger, avisa del fallo con su motivo, no pone la mesa al día y vuelve a encender el botón', async (t) => {
  const m = montar(t, { rutas: CON_CINCO });
  await clicar(m.boton());
  assert.deepEqual([m.sucesos, m.boton().disabled], [[['fallo', 'Ya tienes cinco en curso: termina una antes de coger otra.']], false]);
});

test('pulsar fuera del botón no coge nada; soltar deja de escuchar la mesa', async (t) => {
  const m = montar(t);
  await clicar(m.raiz.querySelector(conMarca('fuera')));
  m.cogida.soltar();
  await clicar(m.boton());
  assert.deepEqual([m.llamadas, m.sucesos, m.boton().disabled], [[], [], false]);
});
