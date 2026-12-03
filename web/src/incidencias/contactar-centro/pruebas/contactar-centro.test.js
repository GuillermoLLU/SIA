import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { AVISO, FALTA_EL_MENSAJE, NO_SE_ENVIO } from '../constantes.js';
import { enviar, error, escribir, montar } from './ayudantes.js';
import { MENSAJE } from './constantes.js';

test('abrir pinta la ventana con el foco en el mensaje y sin error', (t) => {
  const { raiz, f } = montar(t);
  assert.deepEqual([raiz.querySelectorAll(conMarca('ventana-del-contacto')).length, document.activeElement, error(f())], [1, f().querySelector(conMarca('mensaje-al-centro')), null]);
});

test('enviar sin mensaje, o solo con espacios, dice que falta y no envía; escribir lo esconde', (t) => {
  const { f, llamadas, sucesos } = montar(t);
  const evento = enviar(f());
  assert.deepEqual([evento.defaultPrevented, error(f())], [true, FALTA_EL_MENSAJE]);
  escribir(f(), ' \n ');
  assert.equal(error(f()), null);
  enviar(f());
  assert.deepEqual([error(f()), llamadas, sucesos, f().querySelector(conMarca('enviar-al-centro')).disabled], [FALTA_EL_MENSAJE, [], [], false]);
  assert.equal(FALTA_EL_MENSAJE, 'Falta: Mensaje al centro.');
});

test('con mensaje: apaga el botón mientras lo deja como nota pública, sin espacios a los lados; después cierra, pone al día Seguimiento y avisa', async (t) => {
  let soltar;
  const pendiente = new Promise((listo) => { soltar = listo; });
  const { f, llamadas, sucesos } = montar(t, { rutas: { 'POST /api/issues/INC1/notes': () => pendiente.then(() => ({ status: 200, body: { id: 'n1' } })) } });
  const formulario = f();
  escribir(formulario, MENSAJE);
  enviar(formulario);
  await asentar();
  assert.deepEqual([formulario.querySelector(conMarca('enviar-al-centro')).disabled, llamadas.map(({ clave, cuerpo }) => [clave, cuerpo]), sucesos], [true, [['POST /api/issues/INC1/notes', { body: '¿Podéis reiniciar la PDA 3?', visibility: 'public' }]], []]);
  soltar();
  await asentar();
  assert.deepEqual(sucesos, [['cerrada'], ['anotada'], ['aviso', AVISO]]);
  assert.equal(AVISO, 'Mensaje al centro en Seguimiento. Cuando conectemos SIGLO, le llegará y la issue pasará a Pendiente (cliente).');
});

test('si el bridge no lo deja: dice su motivo, vuelve a encender el botón y no cierra', async (t) => {
  const { f, sucesos } = montar(t, { rutas: { 'POST /api/issues/INC1/notes': () => ({ status: 400, body: { error: 'La nota necesita texto, hasta 4.000 caracteres.' } }) } });
  escribir(f(), 'x'.repeat(4001));
  enviar(f());
  await asentar();
  assert.deepEqual([error(f()), f().querySelector(conMarca('enviar-al-centro')).disabled, sucesos], ['La nota necesita texto, hasta 4.000 caracteres.', false, []]);
});

test('si la ventana se cierra mientras envía, se termina igual: no vuelve a cerrar, pone al día Seguimiento y avisa', async (t) => {
  let soltar;
  const pendiente = new Promise((listo) => { soltar = listo; });
  const { f, sucesos, cerrarLaVentana } = montar(t, { rutas: { 'POST /api/issues/INC1/notes': () => pendiente.then(() => ({ status: 200, body: { id: 'n1' } })) } });
  escribir(f(), 'Hola');
  enviar(f());
  await asentar();
  cerrarLaVentana();
  soltar();
  await asentar();
  assert.deepEqual(sucesos, [['cerrada'], ['anotada'], ['aviso', AVISO]]);
});

test('si la ventana se cierra mientras envía y el bridge no lo deja, el motivo sale en el aviso', async (t) => {
  let soltar;
  const pendiente = new Promise((listo) => { soltar = listo; });
  const { f, sucesos, cerrarLaVentana } = montar(t, { rutas: { 'POST /api/issues/INC1/notes': () => pendiente.then(() => ({ status: 403, body: { error: 'No puedes.' } })) } });
  escribir(f(), 'Hola');
  enviar(f());
  await asentar();
  cerrarLaVentana();
  soltar();
  await asentar();
  assert.deepEqual(sucesos, [['cerrada'], ['aviso', `${NO_SE_ENVIO}No puedes.`]]);
  assert.equal(NO_SE_ENVIO, 'No se ha enviado al centro: ');
});

test('lo que se escribe o se envía fuera de la ventana no la toca', (t) => {
  const { raiz, f, sucesos } = montar(t);
  enviar(f());
  raiz.querySelector(conMarca('campo-ajeno')).dispatchEvent(new window.Event('input', { bubbles: true }));
  const evento = enviar(raiz.querySelector('[data-act-form="otra"]'));
  assert.deepEqual([error(f()), evento.defaultPrevented, sucesos], [FALTA_EL_MENSAJE, false, []]);
});

test('cerrar dos veces no falla: la segunda ya no tiene nada que soltar', (t) => {
  const { contacto, raiz } = montar(t);
  contacto.cerrar();
  contacto.cerrar();
  assert.equal(raiz.querySelectorAll(conMarca('ventana-del-contacto')).length, 1);
});
