import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { NO_SE_REASIGNO } from '../constantes.js';
import { elegir, enviar, error, escribir, montar, personasEnLaLista } from './ayudantes.js';

test('abrir pide los compañeros y ofrece primero «a mí» y después a quien conoce el origen, sin quien lo lleva; el foco, en el motivo', async (t) => {
  const { raiz, f, llamadas } = await montar(t);
  assert.deepEqual([llamadas.map(({ clave }) => clave), personasEnLaLista(f()), document.activeElement, error(f()), raiz.querySelectorAll(conMarca('ventana-de-reasignar')).length], [['GET /api/issues/teammates'], [['u-yo', 'Lola (a mí)'], ['u1', 'Ana'], ['u4', 'Dani']], f().elements.comment, null, 1]);
});

test('enviar con algo que falta dice lo primero que falta y no reasigna; elegir o escribir lo esconde', async (t) => {
  const { f, llamadas, sucesos } = await montar(t);
  const evento = enviar(f());
  assert.deepEqual([evento.defaultPrevented, error(f())], [true, 'Falta: Compañero.']);
  elegir(f(), 'u1');
  assert.equal(error(f()), null);
  escribir(f(), '  ');
  enviar(f());
  assert.equal(error(f()), 'Falta: Motivo.');
  escribir(f(), 'x');
  assert.deepEqual([error(f()), llamadas.length, sucesos, f().querySelector('[type=submit]').disabled], [null, 1, [], false]);
});

test('a otra persona, de momento de prueba: cierra y avisa sin mover nada', async (t) => {
  const { f, llamadas, sucesos } = await montar(t);
  elegir(f(), 'u4');
  escribir(f(), 'Lo lleva Dani');
  enviar(f());
  await asentar();
  assert.deepEqual([llamadas.length, sucesos], [1, [['cerrada'], ['aviso', 'Reasignar a Dani: preparado, pero aún no se mueve (de prueba).']]]);
});

test('a mí: apaga el botón mientras pasa a mi mesa y deja el motivo como nota; después cierra, me la pone delante y avisa', async (t) => {
  let soltar;
  const pendiente = new Promise((listo) => { soltar = listo; });
  const { f, llamadas, sucesos } = await montar(t, { rutas: { 'POST /api/issues/INC9/take': () => pendiente.then(() => ({ status: 200, body: { ok: true } })), 'POST /api/issues/INC9/notes': () => ({ status: 200, body: { id: 'n1' } }) } });
  const formulario = f();
  elegir(formulario, 'u-yo');
  escribir(formulario, ' Pepe está de vacaciones. ');
  enviar(formulario);
  await asentar();
  assert.deepEqual([formulario.querySelector('[type=submit]').disabled, llamadas.map(({ clave }) => clave), sucesos], [true, ['GET /api/issues/teammates', 'POST /api/issues/INC9/take'], []]);
  soltar();
  await asentar();
  assert.deepEqual([llamadas.at(-1).cuerpo, sucesos], [{ body: 'Pepe está de vacaciones.' }, [['cerrada'], ['mía', 'INC9'], ['aviso', 'INC9 ya está en tu mesa.']]]);
});

test('si el bridge no me la da: dice su motivo, vuelve a encender el botón, no deja la nota y no cierra', async (t) => {
  const { f, llamadas, sucesos } = await montar(t, { rutas: { 'POST /api/issues/INC9/take': () => ({ status: 409, body: { error: 'Ya la tiene otra persona.' } }) } });
  elegir(f(), 'u-yo');
  escribir(f(), 'Motivo');
  enviar(f());
  await asentar();
  assert.deepEqual([error(f()), f().querySelector('[type=submit]').disabled, llamadas.map(({ clave }) => clave), sucesos], ['Ya la tiene otra persona.', false, ['GET /api/issues/teammates', 'POST /api/issues/INC9/take'], []]);
});

test('si la ventana se cierra mientras pasa a mi mesa, se termina igual: no vuelve a cerrar, me la pone delante y avisa', async (t) => {
  let soltar;
  const pendiente = new Promise((listo) => { soltar = listo; });
  const { f, sucesos, cerrarLaVentana } = await montar(t, { rutas: { 'POST /api/issues/INC9/take': () => pendiente.then(() => ({ status: 200, body: { ok: true } })), 'POST /api/issues/INC9/notes': () => ({ status: 200, body: { id: 'n1' } }) } });
  elegir(f(), 'u-yo');
  escribir(f(), 'Motivo');
  enviar(f());
  await asentar();
  cerrarLaVentana();
  soltar();
  await asentar();
  assert.deepEqual(sucesos, [['cerrada'], ['mía', 'INC9'], ['aviso', 'INC9 ya está en tu mesa.']]);
});

test('si la ventana se cierra mientras pasa a mi mesa y el bridge no me la da, el motivo sale en el aviso', async (t) => {
  let soltar;
  const pendiente = new Promise((listo) => { soltar = listo; });
  const { f, sucesos, cerrarLaVentana } = await montar(t, { rutas: { 'POST /api/issues/INC9/take': () => pendiente.then(() => ({ status: 409, body: { error: 'Ya la tiene otra persona.' } })) } });
  elegir(f(), 'u-yo');
  escribir(f(), 'Motivo');
  enviar(f());
  await asentar();
  cerrarLaVentana();
  soltar();
  await asentar();
  assert.deepEqual(sucesos, [['cerrada'], ['aviso', `${NO_SE_REASIGNO}Ya la tiene otra persona.`]]);
  assert.equal(NO_SE_REASIGNO, 'No se ha reasignado: ');
});

test('lo que se escribe o se envía fuera de la ventana de reasignar no la toca', async (t) => {
  const { raiz, f, sucesos } = await montar(t);
  enviar(f());
  raiz.querySelector('[name="otro"]').dispatchEvent(new window.Event('input', { bubbles: true }));
  const evento = enviar(raiz.querySelector('[data-act-form="otra"]'));
  assert.deepEqual([error(f()), evento.defaultPrevented, sucesos], ['Falta: Compañero.', false, []]);
});

test('cerrar dos veces no falla: la segunda ya no tiene nada que soltar', async (t) => {
  const { reasignacion, raiz } = await montar(t);
  reasignacion.cerrar();
  reasignacion.cerrar();
  assert.equal(raiz.querySelectorAll(conMarca('ventana-de-reasignar')).length, 1);
});
