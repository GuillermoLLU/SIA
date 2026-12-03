import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { FALTA_EL_TELEFONO, FALTA_LO_HABLADO, NO_SE_GUARDO } from '../constantes.js';
import { apagados, enviar, error, escribir, montar } from './ayudantes.js';
import { ANOTADA, AVISO_ATENDIDA, AVISO_SIN_RESPUESTA, CON_CONTACTO, ENTRADAS } from './constantes.js';

test('abrir con una llamada anterior: su teléfono propuesto y de dónde sale, el foco en lo que se habló y los botones encendidos', (t) => {
  const { raiz, f } = montar(t, { entradas: ENTRADAS, descripcion: CON_CONTACTO });
  assert.deepEqual([raiz.querySelectorAll(conMarca('ventana-de-la-llamada')).length, f().elements.phone.value, f().querySelector('#iss-f-phone + small').textContent, document.activeElement, error(f()), apagados(f())], [1, '+90 212 555 0199', 'El de la última llamada.', f().elements.comment, null, [false, false]]);
});

test('abrir sin teléfono que proponer: vacío y el foco en el teléfono', (t) => {
  const { f } = montar(t);
  assert.deepEqual([f().elements.phone.value, document.activeElement], ['', f().elements.phone]);
});

test('enviar sin un teléfono que valga o, atendida, sin lo que se habló dice qué falta y no guarda nada; escribir lo esconde', (t) => {
  const { f, llamadas, sucesos } = montar(t);
  const evento = enviar(f(), 'guardar-llamada');
  assert.deepEqual([evento.defaultPrevented, error(f())], [true, FALTA_EL_TELEFONO]);
  escribir(f(), 'phone', '1234');
  assert.equal(error(f()), null);
  enviar(f(), 'no-responden');
  assert.equal(error(f()), FALTA_EL_TELEFONO);
  escribir(f(), 'phone', '+34 600 000 000');
  escribir(f(), 'comment', '   ');
  enviar(f(), 'guardar-llamada');
  assert.deepEqual([error(f()), llamadas, sucesos, apagados(f())], [FALTA_LO_HABLADO, [], [], [false, false]]);
});

test('«No responden» con teléfono: apaga los botones mientras guarda el intento como nota interna y después cierra, pone al día Seguimiento y avisa', async (t) => {
  let soltar;
  const pendiente = new Promise((listo) => { soltar = listo; });
  const { f, llamadas, sucesos } = montar(t, { rutas: { 'POST /api/issues/INC1/notes': () => pendiente.then(() => ({ status: 201, body: ANOTADA })) } });
  const formulario = f();
  escribir(formulario, 'phone', ' +34 600 000 000 ');
  enviar(formulario, 'no-responden');
  await asentar();
  assert.deepEqual([apagados(formulario), llamadas.map(({ clave, cuerpo }) => [clave, cuerpo]), sucesos], [[true, true], [['POST /api/issues/INC1/notes', { body: '+34 600 000 000 Intentamos contactar con el centro y no responden.', tag: 'CALLKO', visibility: 'internal' }]], []]);
  soltar();
  await asentar();
  assert.deepEqual(sucesos, [['cerrada'], ['registrada'], ['aviso', AVISO_SIN_RESPUESTA]]);
});

test('«Guardar llamada» atendida: la nota lleva el teléfono propuesto y lo que se habló', async (t) => {
  const { f, llamadas, sucesos } = montar(t, { entradas: ENTRADAS, rutas: { 'POST /api/issues/INC1/notes': () => ({ status: 201, body: ANOTADA }) } });
  escribir(f(), 'comment', ' Confirma que ya escanean. ');
  enviar(f(), 'guardar-llamada');
  await asentar();
  assert.deepEqual([llamadas.map(({ cuerpo }) => cuerpo), sucesos.at(-1)], [[{ body: '+90 212 555 0199 Confirma que ya escanean.', tag: 'CALLOK', visibility: 'internal' }], ['aviso', AVISO_ATENDIDA]]);
});

test('si el bridge no la guarda: dice su motivo, vuelve a encender los botones y no cierra', async (t) => {
  const { f, sucesos } = montar(t, { rutas: { 'POST /api/issues/INC1/notes': () => ({ status: 403, body: { error: 'Solo puedes anotar tus incidencias.' } }) } });
  escribir(f(), 'phone', '12345');
  enviar(f(), 'no-responden');
  await asentar();
  assert.deepEqual([error(f()), apagados(f()), sucesos], ['Solo puedes anotar tus incidencias.', [false, false], []]);
});

test('lo que se escribe o se envía fuera de la ventana de la llamada no la toca', (t) => {
  const { raiz, f, sucesos } = montar(t);
  enviar(f(), 'guardar-llamada');
  const otro = raiz.querySelector('[name="otro"]');
  otro.value = 'x';
  otro.dispatchEvent(new window.Event('input', { bubbles: true }));
  const evento = new window.Event('submit', { bubbles: true, cancelable: true });
  raiz.querySelector('[data-act-form="otra"]').dispatchEvent(evento);
  assert.deepEqual([error(f()), evento.defaultPrevented, sucesos], [FALTA_EL_TELEFONO, false, []]);
});

test('cerrar dos veces no falla: la segunda ya no tiene nada que soltar', (t) => {
  const { llamada, raiz } = montar(t);
  llamada.cerrar();
  llamada.cerrar();
  assert.equal(raiz.querySelectorAll(conMarca('ventana-de-la-llamada')).length, 1);
});

test('si la ventana se cierra mientras guarda, la llamada se termina igual: no vuelve a cerrar, pone al día Seguimiento y avisa', async (t) => {
  let soltar;
  const pendiente = new Promise((listo) => { soltar = listo; });
  const { f, llamadas, sucesos, cerrarLaVentana } = montar(t, { rutas: { 'POST /api/issues/INC1/notes': () => pendiente.then(() => ({ status: 201, body: ANOTADA })) } });
  escribir(f(), 'phone', '12345');
  enviar(f(), 'no-responden');
  await asentar();
  cerrarLaVentana();
  soltar();
  await asentar();
  assert.deepEqual([llamadas.length, sucesos], [1, [['cerrada'], ['registrada'], ['aviso', AVISO_SIN_RESPUESTA]]]);
});

test('si la ventana se cierra mientras guarda y el bridge no la guarda, lo dice en el aviso', async (t) => {
  let soltar;
  const pendiente = new Promise((listo) => { soltar = listo; });
  const { f, sucesos, cerrarLaVentana } = montar(t, { rutas: { 'POST /api/issues/INC1/notes': () => pendiente.then(() => ({ status: 403, body: { error: 'Solo puedes anotar tus incidencias.' } })) } });
  escribir(f(), 'phone', '12345');
  enviar(f(), 'no-responden');
  await asentar();
  cerrarLaVentana();
  soltar();
  await asentar();
  assert.deepEqual(sucesos, [['cerrada'], ['aviso', `${NO_SE_GUARDO}Solo puedes anotar tus incidencias.`]]);
  assert.equal(NO_SE_GUARDO, 'No se ha guardado la llamada: ');
});
