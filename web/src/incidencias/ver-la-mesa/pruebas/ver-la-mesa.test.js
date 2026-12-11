import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { entrando, montar, pedidasEn, pintada, tic } from './ayudantes.js';
import { datos } from './ayudantes-puras.js';
import { DATOS } from './constantes.js';

test('la primera vez pide la mesa, la pinta con sus piezas y entra en cascada lo que dura su entrada', async (t) => {
  const { raiz, mesa, sucesos } = montar(t);
  await mesa.ensenar();
  const piezas = ['cifras', 'enCurso', 'seguimiento', 'resueltas', 'dia', 'llamada', 'historico'].map((p) => Boolean(raiz.querySelector(conMarca(p))));
  const alEntrar = entrando(raiz);
  t.mock.timers.tick(1799);
  const casi = entrando(raiz);
  t.mock.timers.tick(1);
  assert.deepEqual([sucesos, pintada(raiz), piezas, alEntrar, casi, entrando(raiz), mesa.datos()], [['pedida', 'al-pintar'], true, Array(7).fill(true), true, true, false, DATOS]);
});

test('al volver a la vista la pinta al momento con lo que tenía, entra en cascada y se pone al día por detrás', async (t) => {
  const { raiz, mesa, sucesos } = montar(t, [DATOS, datos({ free: 9 })]);
  await mesa.ensenar();
  t.mock.timers.tick(1800);
  sucesos.length = 0;
  await mesa.ensenar();
  await asentar();
  assert.deepEqual([sucesos, entrando(raiz), mesa.datos().free], [['al-pintar', 'pedida', 'al-pintar'], true, 9]);
});

test('sin foto cargada, la mesa vacía con el botón de cargar que le dan', async (t) => {
  const { raiz, mesa } = montar(t, [datos({ taken: null })]);
  await mesa.ensenar();
  assert.deepEqual([pintada(raiz), Boolean(raiz.querySelector(`${conMarca('mesa-vacia')} ${conMarca('cargar')}`))], [false, true]);
});

test('sin foto y con Remedy conectado, el botón de cargar lo sabe', async (t) => {
  const { mesa, llamadas } = montar(t, [datos({ taken: null, remedy: true })]);
  await mesa.ensenar();
  assert.deepEqual(llamadas.filter(([pieza]) => pieza === 'cargar').map(([, remedy]) => remedy), [true]);
});

test('si no puede pedirla, lo dice con el motivo escapado', async (t) => {
  const { raiz, mesa } = montar(t, [new Error('<b>caída</b>')]);
  await mesa.ensenar();
  assert.equal(raiz.innerHTML, '<div class="iss-page"><p class="iss-empty">No se pudieron cargar las incidencias: &lt;b&gt;caída&lt;/b&gt;</p></div>');
});

test('con una issue abierta, al volver a la vista vuelve a la issue sin pintar la mesa', async (t) => {
  const { mesa, sucesos } = montar(t);
  await mesa.ensenar();
  mesa.dejarPorUnaIssue();
  sucesos.length = 0;
  await mesa.ensenar();
  assert.deepEqual(sucesos, ['volver-a-la-issue']);
});

test('cada quince segundos se pone al día; con lo mismo y en el mismo minuto no se repinta, y con algo nuevo sí, sin mover lo que se leía', async (t) => {
  const { raiz, mesa, sucesos, cola } = montar(t);
  await mesa.ensenar();
  sucesos.length = 0;
  await tic(t);
  const igual = [...sucesos];
  cola.splice(0, cola.length, datos({ free: 7 }));
  raiz.scrollTop = 40;
  await tic(t);
  assert.deepEqual([igual, sucesos.slice(1), raiz.scrollTop, mesa.datos().free], [['pedida'], ['pedida', 'al-pintar'], 40, 7]);
});

test('si al ponerse al día salen listas que antes no estaban, empiezan arriba del todo', async (t) => {
  const { raiz, mesa, cola } = montar(t, [datos({ taken: null })]);
  await mesa.ensenar();
  cola.splice(0, cola.length, DATOS);
  await tic(t);
  assert.deepEqual([pintada(raiz), ['cifras', 'enCurso', 'seguimiento', 'resueltas', 'dia', 'llamada', 'historico'].map((pieza) => raiz.querySelector(conMarca(pieza)).scrollTop)], [true, Array(7).fill(0)]);
});

test('no se pone al día escondida, con una pieza ocupada, con una ventana o un selector abiertos, ni con una issue abierta', async (t) => {
  const { raiz, mesa, sucesos, ocupacion } = montar(t);
  await mesa.ensenar();
  const cuantas = [];
  raiz.hidden = true; await tic(t); cuantas.push(pedidasEn(sucesos)); raiz.hidden = false;
  ocupacion.ocupada = true; await tic(t); cuantas.push(pedidasEn(sucesos)); ocupacion.ocupada = false;
  raiz.insertAdjacentHTML('beforeend', '<div class="iss-modal" data-marca="ventana"></div>'); await tic(t); cuantas.push(pedidasEn(sucesos)); raiz.querySelector(conMarca('ventana')).remove();
  raiz.insertAdjacentHTML('beforeend', '<div data-pick data-marca="selector"><button aria-expanded="true"></button></div>'); await tic(t); cuantas.push(pedidasEn(sucesos)); raiz.querySelector(conMarca('selector')).remove();
  Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }); await tic(t); cuantas.push(pedidasEn(sucesos)); delete document.visibilityState;
  mesa.dejarPorUnaIssue(); await tic(t); cuantas.push(pedidasEn(sucesos));
  assert.deepEqual(cuantas, [1, 1, 1, 1, 1, 1]);
});

test('si mientras llega se abre algo, la mesa no se toca', async (t) => {
  const { raiz, mesa, sucesos, ocupacion, cola } = montar(t);
  await mesa.ensenar();
  cola.splice(0, cola.length, datos({ free: 8 }));
  sucesos.length = 0;
  t.mock.timers.tick(15000);
  ocupacion.ocupada = true;
  await asentar();
  assert.deepEqual([sucesos, mesa.datos().free, pintada(raiz)], [['pedida'], 3, true]);
});

test('si ponerse al día por detrás falla, la mesa se queda como estaba', async (t) => {
  const { mesa, sucesos, cola } = montar(t);
  await mesa.ensenar();
  cola.splice(0, cola.length, new Error('sin red'));
  sucesos.length = 0;
  await tic(t);
  assert.deepEqual([sucesos, mesa.datos()], [['pedida'], DATOS]);
});

test('volver con lo nuevo: la pide, deja hacer lo que toca al tenerla y se pinta arriba del todo; si no llega, con lo que tenía', async (t) => {
  const { raiz, mesa, sucesos, cola } = montar(t);
  await mesa.ensenar();
  cola.splice(0, cola.length, datos({ free: 6 }));
  sucesos.length = 0;
  raiz.scrollTop = 30;
  await mesa.volverConLoNuevo(() => sucesos.push('al-tenerla'));
  const conLoNuevo = [[...sucesos], mesa.datos().free, raiz.scrollTop];
  cola.splice(0, cola.length, new Error('sin red'));
  sucesos.length = 0;
  await mesa.volverConLoNuevo(() => sucesos.push('al-tenerla'));
  assert.deepEqual([conLoNuevo, sucesos, mesa.datos().free], [[['pedida', 'al-tenerla', 'al-pintar'], 6, 0], ['pedida', 'al-tenerla', 'al-pintar'], 6]);
});

test('volver al panel la repinta arriba del todo sin pedirla; pintar la repinta donde esté; ponerse al día la pide y la pinta', async (t) => {
  const { raiz, mesa, sucesos } = montar(t);
  await mesa.ensenar();
  mesa.dejarPorUnaIssue();
  sucesos.length = 0;
  raiz.scrollTop = 25;
  mesa.volverAlPanel();
  const alVolver = [[...sucesos], raiz.scrollTop];
  raiz.scrollTop = 12;
  mesa.pintar();
  await mesa.ponerseAlDia();
  assert.deepEqual([alVolver, raiz.scrollTop, sucesos.slice(1)], [[['al-pintar'], 0], 12, ['al-pintar', 'pedida', 'al-pintar']]);
});
test('al quedarse con un escalado: con el panel a la vista, se pone al día; con una issue abierta, vuelve a ella sin pedir la mesa; de vuelta en el panel, otra vez se pone al día', async (t) => {
  const { mesa, sucesos } = montar(t);
  await mesa.ensenar();
  sucesos.length = 0;
  await mesa.ponerseAlDiaOVolverALaIssue(() => sucesos.push('volver'));
  const enElPanel = [...sucesos];
  mesa.dejarPorUnaIssue();
  sucesos.length = 0;
  mesa.ponerseAlDiaOVolverALaIssue(() => sucesos.push('volver'));
  const conLaIssue = [...sucesos];
  mesa.volverAlPanel();
  sucesos.length = 0;
  await mesa.ponerseAlDiaOVolverALaIssue(() => sucesos.push('volver'));
  assert.deepEqual([enElPanel, conLaIssue, sucesos], [['pedida', 'al-pintar'], ['volver'], ['pedida', 'al-pintar']]);
});
