import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { opciones } from './ayudantes-puras.js';
import { boton, elegir, enviar, error, formulario, montar } from './ayudantes.js';
import { EQUIPO } from './constantes.js';

test('preparar pide el equipo una sola vez y el formulario lo ofrece; si llegó vacío, lo vuelve a pedir', async (t) => {
  const lleno = await montar(t);
  await lleno.asignacion.preparar();
  const vacio = await montar(t, { equipo: [[], EQUIPO] });
  const antes = opciones(vacio.lateral.innerHTML);
  await vacio.asignacion.preparar();
  assert.deepEqual([lleno.sucesos, opciones(lleno.lateral.innerHTML), antes, vacio.sucesos], [[['pide el equipo']], ['u-ana', 'u-eva'], [], [['pide el equipo'], ['pide el equipo']]]);
});

test('enviar sin elegir a nadie no asigna: dice que falta a quién y avisa del cambio', async (t) => {
  const { lateral, sucesos } = await montar(t);
  sucesos.length = 0;
  const evento = enviar(formulario(lateral));
  await asentar();
  assert.deepEqual([evento.defaultPrevented, error(lateral), sucesos, boton(lateral)], [true, 'Elige a quién asignarla.', [['cambia']], [false, 'Asignar']]);
});

test('enviar eligiendo: mientras asigna, «Asignando…» apagado; luego avisa con su nombre, quita el error y la da por asignada', async (t) => {
  let responder;
  const { lateral, sucesos, asignacion } = await montar(t, { asignar: () => new Promise((listo) => { responder = listo; }) });
  enviar(formulario(lateral));
  sucesos.length = 0;
  elegir(lateral, 'u-ana');
  enviar(formulario(lateral));
  const mientras = [boton(lateral), error(lateral)];
  responder(null);
  await asentar();
  assert.deepEqual([mientras, sucesos, asignacion.errorHtml(), asignacion.formularioHtml(EQUIPO).includes('>Asignar</button>')], [[[true, 'Asignando…'], null], [['cambia'], ['asigna', 'INC1', 'u-ana'], ['avisa', 'Asignada a Ana: ya está en su mesa.'], ['asignada']], '', true]);
});

test('a alguien que no está en el equipo pedido lo asigna y lo nombra «esa persona»', async (t) => {
  const { lateral, sucesos } = await montar(t);
  elegir(lateral, 'u-otra');
  enviar(formulario(lateral));
  await asentar();
  assert.deepEqual(sucesos.filter(([que]) => que === 'avisa'), [['avisa', 'Asignada a esa persona: ya está en su mesa.']]);
});

test('si no se puede asignar, enseña su motivo con Asignar encendido, y no avisa ni la da por asignada', async (t) => {
  const { lateral, sucesos } = await montar(t, { asignar: () => Promise.reject(new Error('Esa persona no es <válida>')) });
  sucesos.length = 0;
  elegir(lateral, 'u-ana');
  enviar(formulario(lateral));
  await asentar();
  assert.deepEqual([error(lateral), boton(lateral), sucesos], ['Esa persona no es <válida>', [false, 'Asignar'], [['cambia'], ['asigna', 'INC1', 'u-ana'], ['cambia']]]);
});

test('olvidar quita el error; enviar otro formulario de la raíz no lo toca ni lo para', async (t) => {
  const { raiz, lateral, sucesos, asignacion } = await montar(t);
  enviar(formulario(lateral));
  const conError = asignacion.errorHtml();
  asignacion.olvidar();
  sucesos.length = 0;
  const otro = enviar(raiz.querySelector(conMarca('otro')));
  await asentar();
  assert.deepEqual([conError.includes('Elige a quién asignarla.'), asignacion.errorHtml(), otro.defaultPrevented, sucesos], [true, '', false, []]);
});
