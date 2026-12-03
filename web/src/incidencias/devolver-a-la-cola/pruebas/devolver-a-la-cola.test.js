import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pieza as enDialogo } from '../../../ui/pruebas/ayudantes-dialogo.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { AVISO } from '../constantes.js';
import { clicar, montar } from './ayudantes.js';

test('Devolver pregunta con el número y el título de la issue abierta, con el botón apagado mientras pregunta', async (t) => {
  const m = montar(t);
  await clicar(m.boton());
  assert.deepEqual([enDialogo('dialogo').hidden, enDialogo('titulo-del-dialogo').textContent, enDialogo('aceptar').textContent, m.boton().disabled], [false, 'Devolver a la cola', 'Devolver', true]);
  assert.match(enDialogo('cuerpo-del-dialogo').innerHTML, /<span class="iss-dlg-code">INC1<\/span><span class="iss-dlg-text">PDA &lt;sin&gt; red<\/span>/);
  assert.deepEqual([m.llamadas, m.sucesos], [[], []]);
});

test('cancelar no la devuelve y vuelve a encender el botón', async (t) => {
  const m = montar(t);
  await clicar(m.boton());
  await clicar(enDialogo('cancelar'));
  assert.deepEqual([m.llamadas, m.sucesos, m.boton().disabled], [[], [], false]);
});

test('aceptar la devuelve, pone la mesa al día y avisa', async (t) => {
  const m = montar(t);
  await clicar(m.boton());
  await clicar(enDialogo('aceptar'));
  assert.deepEqual([m.llamadas.map(({ clave, cuerpo }) => [clave, cuerpo]), m.sucesos], [[['POST /api/issues/INC1/release', {}]], [['devuelta'], ['aviso', AVISO]]]);
});

test('si el bridge no la deja, avisa del fallo con su motivo, no pone la mesa al día y vuelve a encender el botón', async (t) => {
  const m = montar(t, { rutas: { 'POST /api/issues/INC1/release': () => ({ status: 409, body: { error: 'Esa issue ya no es tuya.' } }) } });
  await clicar(m.boton());
  await clicar(enDialogo('aceptar'));
  assert.deepEqual([m.sucesos, m.boton().disabled], [[['fallo', 'Esa issue ya no es tuya.']], false]);
});

test('pulsar fuera del botón no pregunta; soltar deja de escuchar la mesa', async (t) => {
  const m = montar(t);
  await clicar(m.raiz.querySelector(conMarca('fuera')));
  assert.equal(enDialogo('dialogo').hidden, true);
  m.devolucion.soltar();
  await clicar(m.boton());
  assert.deepEqual([enDialogo('dialogo').hidden, m.boton().disabled], [true, false]);
});
