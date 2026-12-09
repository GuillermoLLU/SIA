import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { FALTA_LO_RECLAMADO, NO_SE_RECLAMO } from '../constantes.js';
import { enviar, error, escribir, montar } from './ayudantes.js';
import { AVISO_AL_PROVEEDOR } from './constantes.js';

test('abrir pinta la ventana con el foco en lo que se reclama y sin error', (t) => {
  const { raiz, f } = montar(t);
  assert.deepEqual([raiz.querySelectorAll(conMarca('ventana-de-la-reclamacion')).length, document.activeElement, error(f())], [1, f().querySelector(conMarca('lo-que-se-reclama')), null]);
});

test('trae el mensaje de serie; sin decir qué se reclama, o solo con espacios, dice que falta y no reclama; escribir lo esconde', (t) => {
  const { f, llamadas, sucesos } = montar(t);
  assert.equal(f().querySelector(conMarca('lo-que-se-reclama')).value, 'Hola,\n\n¿Hay alguna novedad con respecto a esta incidencia? ¿Nos podríais actualizar?\n\nGracias');
  escribir(f(), '');
  const evento = enviar(f());
  assert.deepEqual([evento.defaultPrevented, error(f())], [true, FALTA_LO_RECLAMADO]);
  escribir(f(), ' \n ');
  assert.equal(error(f()), null);
  enviar(f());
  assert.deepEqual([error(f()), llamadas, sucesos, f().querySelector(conMarca('reclamar')).disabled], [FALTA_LO_RECLAMADO, [], [], false]);
  assert.equal(FALTA_LO_RECLAMADO, 'Falta: Qué le reclamas.');
});

test('con lo que se reclama: apaga el botón mientras deja la nota de la reclamación, sin espacios a los lados; después cierra, pone al día Seguimiento y avisa', async (t) => {
  let soltar;
  const pendiente = new Promise((listo) => { soltar = listo; });
  const { f, llamadas, sucesos } = montar(t, { rutas: { 'POST /api/issues/INC1/chase': () => pendiente.then(() => ({ status: 200, body: { id: 'n1', remedy: true, jira: 'skipped' } })) } });
  const formulario = f();
  escribir(formulario, ' ¿Hay fecha? ');
  enviar(formulario);
  await asentar();
  assert.deepEqual([formulario.querySelector(conMarca('reclamar')).disabled, llamadas.map(({ clave, cuerpo }) => [clave, cuerpo]), sucesos], [true, [['POST /api/issues/INC1/chase', { note: 'Reclamado a Proveedor: ¿Hay fecha?', message: '¿Hay fecha?' }]], []]);
  soltar();
  await asentar();
  assert.deepEqual(sucesos, [['cerrada'], ['anotada'], ['aviso', AVISO_AL_PROVEEDOR]]);
});

test('si el bridge no la deja: dice su motivo, vuelve a encender el botón y no cierra', async (t) => {
  const { f, sucesos } = montar(t, { rutas: { 'POST /api/issues/INC1/chase': () => ({ status: 400, body: { error: 'La nota necesita texto, hasta 4.000 caracteres.' } }) } });
  escribir(f(), 'x'.repeat(4001));
  enviar(f());
  await asentar();
  assert.deepEqual([error(f()), f().querySelector(conMarca('reclamar')).disabled, sucesos], ['La nota necesita texto, hasta 4.000 caracteres.', false, []]);
});

test('si la ventana se cierra mientras reclama, se termina igual: no vuelve a cerrar, pone al día Seguimiento y avisa', async (t) => {
  let soltar;
  const pendiente = new Promise((listo) => { soltar = listo; });
  const { f, sucesos, cerrarLaVentana } = montar(t, { rutas: { 'POST /api/issues/INC1/chase': () => pendiente.then(() => ({ status: 200, body: { id: 'n1', remedy: true, jira: 'skipped' } })) } });
  escribir(f(), 'Hola');
  enviar(f());
  await asentar();
  cerrarLaVentana();
  soltar();
  await asentar();
  assert.deepEqual(sucesos, [['cerrada'], ['anotada'], ['aviso', AVISO_AL_PROVEEDOR]]);
});

test('si la ventana se cierra mientras reclama y el bridge no la deja, el motivo sale en el aviso', async (t) => {
  let soltar;
  const pendiente = new Promise((listo) => { soltar = listo; });
  const { f, sucesos, cerrarLaVentana } = montar(t, { rutas: { 'POST /api/issues/INC1/chase': () => pendiente.then(() => ({ status: 403, body: { error: 'No puedes.' } })) } });
  escribir(f(), 'Hola');
  enviar(f());
  await asentar();
  cerrarLaVentana();
  soltar();
  await asentar();
  assert.deepEqual(sucesos, [['cerrada'], ['aviso', `${NO_SE_RECLAMO}No puedes.`]]);
  assert.equal(NO_SE_RECLAMO, 'No se ha reclamado: ');
});

test('lo que se escribe o se envía fuera de la ventana no la toca', (t) => {
  const { raiz, f, sucesos } = montar(t);
  escribir(f(), '');
  enviar(f());
  raiz.querySelector(conMarca('campo-ajeno')).dispatchEvent(new window.Event('input', { bubbles: true }));
  const evento = enviar(raiz.querySelector('[data-act-form="otra"]'));
  assert.deepEqual([error(f()), evento.defaultPrevented, sucesos], [FALTA_LO_RECLAMADO, false, []]);
});

test('cerrar dos veces no falla: la segunda ya no tiene nada que soltar', (t) => {
  const { reclamacion, raiz } = montar(t);
  reclamacion.cerrar();
  reclamacion.cerrar();
  assert.equal(raiz.querySelectorAll(conMarca('ventana-de-la-reclamacion')).length, 1);
});
