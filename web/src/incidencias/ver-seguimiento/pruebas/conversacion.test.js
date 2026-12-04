import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tecla } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { clicar, montar, pliegue } from './ayudantes.js';
import { ISSUE } from './constantes.js';

test('mostrar da la pestaña con cuántas notas hay y el panel con todo plegado; la conversación es la de la issue', (t) => {
  const m = montar(t);
  m.pintar();
  assert.deepEqual([m.pestana().innerHTML, m.abiertas(), m.seguimiento.entradas().map(({ key }) => key)], ['Seguimiento<span>3</span>', [], ['m0', 'r0', 'r1', 'n7']]);
  assert.deepEqual([m.seguimiento.entrada('n7').text, m.seguimiento.entrada('nada')], ['Revisado. Sigue igual.', undefined]);
});

test('pulsar una nota la despliega y otra vez la pliega; con Intro o espacio también; con otra tecla, o fuera de la lista, no', (t) => {
  const m = montar(t);
  m.pintar();
  clicar(pliegue(m, 'r0'));
  assert.deepEqual(m.abiertas(), ['r0']);
  assert.equal(tecla(pliegue(m, 'r0'), 'Enter').defaultPrevented, true);
  assert.deepEqual(m.abiertas(), []);
  tecla(pliegue(m, 'n7'), ' ');
  assert.deepEqual([tecla(pliegue(m, 'n7'), 'a').defaultPrevented, m.abiertas()], [false, ['n7']]);
  clicar(m.raiz.querySelector(conMarca('fuera')));
  assert.equal(tecla(m.raiz.querySelector(conMarca('fuera')), 'Enter').defaultPrevented, false);
  assert.deepEqual(m.abiertas(), ['n7']);
});

test('un doble clic en una nota la despliega o la pliega una sola vez: el segundo clic no cuenta', (t) => {
  const m = montar(t);
  m.pintar();
  clicar(pliegue(m, 'r0'), 1);
  clicar(pliegue(m, 'r0'), 2);
  const abiertas = m.abiertas();
  clicar(pliegue(m, 'r0'), 1);
  clicar(pliegue(m, 'r0'), 2);
  assert.deepEqual([abiertas, m.abiertas()], [['r0'], []]);
});

test('si se está seleccionando texto, pulsar no despliega ni pliega', (t) => {
  const m = montar(t);
  m.pintar();
  const seleccion = document.getSelection();
  seleccion.selectAllChildren(m.nota('r0'));
  clicar(pliegue(m, 'r0'));
  seleccion.removeAllRanges();
  assert.deepEqual(m.abiertas(), []);
});

test('abrir despliega una nota una sola vez; repintar la conversación conserva las desplegadas y no toca la pestaña', (t) => {
  const m = montar(t);
  m.pintar();
  m.seguimiento.abrir('n7');
  const antes = m.nota('n7');
  m.seguimiento.abrir('n7');
  assert.equal(m.nota('n7'), antes);
  m.pestana().innerHTML = '';
  m.seguimiento.repintar();
  assert.deepEqual([m.abiertas(), m.pestana().innerHTML], [['n7'], '']);
});

test('ponerse al día relee el seguimiento de la issue, lo repinta con lo nuevo plegado y baja al final', async (t) => {
  const m = montar(t);
  m.pintar();
  m.seguimiento.abrir('r0');
  const desplazable = m.raiz.querySelector('[data-notes-scroll]');
  Object.defineProperty(desplazable, 'scrollHeight', { value: 900 });
  await m.seguimiento.ponerseAlDia();
  assert.deepEqual([m.llamadas.map(({ clave }) => clave), m.pestana().innerHTML, m.seguimiento.entradas().at(-1).key, m.abiertas(), desplazable.scrollTop], [['GET /api/issues/INC1/timeline'], 'Seguimiento<span>4</span>', 'n8', ['r0'], 900]);
});

test('sin issue mostrada, ponerse al día no hace nada; sin la conversación en la mesa, se pone al día sin pintar nada', async (t) => {
  const m = montar(t);
  await m.seguimiento.ponerseAlDia();
  assert.deepEqual(m.llamadas, []);
  m.pintar();
  m.raiz.innerHTML = '';
  await m.seguimiento.ponerseAlDia();
  m.medidor.alCambiar();
  assert.deepEqual([m.llamadas.length, m.seguimiento.entradas().length], [1, 5]);
});

test('sin las notas de Remedy en la foto, la conversación lo avisa', (t) => {
  const m = montar(t, { issue: { ...ISSUE, worklog: null } });
  m.pintar();
  assert.equal(m.raiz.querySelector('[data-notes-list]').firstElementChild, m.raiz.querySelector(conMarca('faltan-las-de-remedy')));
});

test('al enseñarla, ajusta las notas, vigila el ancho de la lista y baja al final; si cambia de ancho, vuelve a ajustar', (t) => {
  const m = montar(t);
  m.pintar();
  const desplazable = m.raiz.querySelector('[data-notes-scroll]');
  Object.defineProperty(desplazable, 'scrollHeight', { value: 500 });
  m.seguimiento.alEnsenar();
  m.seguimiento.alEnsenar();
  const lista = m.raiz.querySelector('[data-notes-list]');
  assert.deepEqual([m.medidor.vigiladas, m.medidor.desconexiones, desplazable.scrollTop], [[lista], 1, 500]);
  m.pintar();
  m.medidor.alCambiar();
  assert.deepEqual([m.medidor.vigiladas.length, m.medidor.desconexiones], [2, 2]);
});
