import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrir, estado, montar, pieza, pulsarFuera } from './ayudantes.js';
import { CON_VERSION } from './constantes.js';

test('al abrir: las cajas, «Configuración» sin flecha, la versión y lo que cuelga de abrirla', async (t) => {
  const { pasos } = montar(t, CON_VERSION);
  await abrir();
  assert.deepEqual([estado(), pasos], [{ abierta: true, titulo: 'Configuración', flecha: false, inicio: true, secciones: [], cuerpo: ['settings-layout'], version: 'SIA v3.2.1' }, ['abre']]);
});

test('sin bridge, la versión se queda en SIA', async (t) => {
  montar(t, new Error('caído'));
  await abrir();
  assert.equal(estado().version, 'SIA');
});

test('una caja enseña su sección con la flecha; la flecha vuelve a las cajas', async (t) => {
  const { pasos } = montar(t, CON_VERSION);
  await abrir();
  pieza('abrir-equipo').click();
  const dentro = estado();
  pieza('volver-en-configuracion').click();
  assert.deepEqual([dentro.secciones, dentro.flecha, dentro.inicio, estado().secciones, estado().flecha, estado().inicio, pasos], [['equipo'], true, false, [], false, true, ['abre', 'entra en equipo']]);
});

test('abrir ya en una sección; a todo el ancho, el nombre de la de antes y su propia vuelta; con el formulario lateral, la flecha lo cierra', async (t) => {
  const { ventana } = montar(t, CON_VERSION);
  await ventana.open('equipo');
  const vueltas = [];
  ventana.setFull(true, () => vueltas.push('ficha'), 'Equipo');
  const completa = estado();
  pieza('volver-en-configuracion').click();
  ventana.setFull(false);
  ventana.showSide(true);
  const lateral = estado();
  pieza('volver-en-configuracion').click();
  assert.deepEqual([completa.titulo, completa.cuerpo, vueltas, lateral.cuerpo, lateral.titulo, estado().cuerpo, estado().secciones], ['Equipo', ['full', 'settings-layout'], ['ficha'], ['settings-layout', 'side-open'], 'Equipo', ['settings-layout'], ['equipo']]);
});

test('quitar la caja de la sección en la que se está vuelve a las cajas; quitar otra, no; y volver a enseñarla', async (t) => {
  const { ventana } = montar(t, CON_VERSION);
  await ventana.open('equipo');
  ventana.showBox('conexiones', false);
  const otra = [estado().secciones, pieza('abrir-conexiones').hidden];
  ventana.showBox('equipo', false);
  ventana.showBox('conexiones', true);
  assert.deepEqual([otra, estado().secciones, estado().inicio, pieza('abrir-equipo').hidden, pieza('abrir-conexiones').hidden], [[['equipo'], true], [], true, true, false]);
});

test('se cierra con la ×, con un clic en el fondo y desde fuera; el segundo clic de un doble clic en el fondo no la cierra, ni un clic dentro', async (t) => {
  const { ventana } = montar(t, CON_VERSION);
  await abrir();
  pulsarFuera(2);
  pieza('titulo-de-configuracion').dispatchEvent(new window.MouseEvent('mousedown', { detail: 1, bubbles: true }));
  const sigue = estado().abierta;
  pulsarFuera(1);
  const fondo = estado().abierta;
  await abrir();
  pieza('cerrar-configuracion').click();
  const cruz = estado().abierta;
  await abrir();
  ventana.close();
  assert.deepEqual([sigue, fondo, cruz, estado().abierta], [true, false, false, false]);
});

test('con movimiento, el título nuevo entra con su animación; si no cambia, no', async (t) => {
  const { ventana } = montar(t, CON_VERSION, 'no-preference');
  const animaciones = [];
  pieza('titulo-de-configuracion').animate = (pasos) => animaciones.push(pasos.length);
  await ventana.open('equipo');
  ventana.setFull(true, () => {}, 'Equipo');
  ventana.setFull(true, () => {}, 'Equipo');
  assert.deepEqual(animaciones, [2]);
});
