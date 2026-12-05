import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { accionesDe, filas, montar, mostrar, pieza, pulsar, pulsarAccion } from './ayudantes.js';
import { FILAS, LISTAS } from './constantes.js';

test('al aparecer pide los proyectos y los enlaces y pinta cada uno con su imagen o su inicial, su título y su proyecto', async (t) => {
  const { llamadas, enlaces } = montar(t, { rutas: LISTAS });
  await mostrar(enlaces, false);
  assert.deepEqual([pieza('enlaces').hidden, llamadas.map(({ clave }) => clave), filas()], [false, ['GET /api/access/projects', 'GET /api/links'], FILAS]);
  assert.deepEqual([...document.querySelectorAll(conMarca('imagen-de-enlace'))].map((imagen) => imagen.tagName), ['SPAN', 'IMG', 'SPAN']);
  assert.equal(pieza('lista-de-enlaces').childNodes.length, 3);
});

test('antes de que lleguen los datos la lista sigue vacía; si pasa a poder editar, dice ya que no hay enlaces, sin «Añadir enlace»', async (t) => {
  const { enlaces } = montar(t, { rutas: LISTAS });
  enlaces.show(true, false);
  assert.equal(pieza('lista-de-enlaces').innerHTML, '');
  enlaces.show(true, true);
  assert.equal(pieza('lista-de-enlaces').textContent, 'Sin enlaces.');
  await asentar();
});

test('si cambia el permiso con la columna ya a la vista, repinta con los lápices sin volver a cargar', async (t) => {
  const { enlaces, llamadas } = montar(t, { rutas: LISTAS });
  await mostrar(enlaces, false);
  await mostrar(enlaces, true);
  assert.deepEqual([accionesDe('edit').length, llamadas.length], [3, 2]);
});

test('sin permiso para editar, ni «Añadir enlace» ni lápices; las notas, solo en los que tienen', async (t) => {
  const { enlaces } = montar(t, { rutas: LISTAS });
  await mostrar(enlaces, false);
  assert.deepEqual([accionesDe('add').length, accionesDe('edit').length, accionesDe('notes').map((boton) => boton.dataset.i)], [0, 0, ['0']]);
});

test('con permiso para editar, «Añadir enlace» arriba y un lápiz en cada uno', async (t) => {
  const { enlaces } = montar(t, { rutas: LISTAS });
  await mostrar(enlaces, true);
  assert.deepEqual([pieza('lista-de-enlaces').querySelector('[data-act]') === accionesDe('add')[0], accionesDe('edit').length], [true, 3]);
});

test('sin proyectos que se vean no deja añadir aunque pueda editar; sin enlaces, lo dice', async (t) => {
  const { enlaces } = montar(t, { rutas: { 'GET /api/access/projects': () => ({ status: 200, body: [] }), 'GET /api/links': () => ({ status: 200, body: [] }) } });
  await mostrar(enlaces, true);
  assert.deepEqual([accionesDe('add').length, pieza('lista-de-enlaces').textContent], [0, 'Sin enlaces.']);
});

test('si no se pueden cargar, lo dice con el motivo', async (t) => {
  const { enlaces } = montar(t, { rutas: { ...LISTAS, 'GET /api/links': () => ({ status: 503, body: { error: 'La base no responde.' } }) } });
  await mostrar(enlaces, false);
  assert.equal(pieza('lista-de-enlaces').textContent, 'No se pudieron cargar: La base no responde.');
});

test('al dejar de poder editar cierra el editor; al ocultarse, también, y ya no recarga al abrir Configuración', async (t) => {
  const { enlaces, lados, llamadas, abrirConfiguracion } = montar(t, { rutas: LISTAS });
  await mostrar(enlaces, true);
  await mostrar(enlaces, false);
  enlaces.show(false);
  abrirConfiguracion();
  await asentar();
  assert.deepEqual([pieza('enlaces').hidden, lados, llamadas.length], [true, [false, false], 2]);
});

test('mostrarla otra vez no la recarga; abrir Configuración sí', async (t) => {
  const { enlaces, llamadas, abrirConfiguracion } = montar(t, { rutas: LISTAS });
  await mostrar(enlaces, false);
  await mostrar(enlaces, false);
  assert.equal(llamadas.length, 2);
  abrirConfiguracion();
  await asentar();
  assert.equal(llamadas.length, 4);
});

test('pulsar un enlace lo abre en otra pestaña, sin darle acceso a esta', async (t) => {
  const { enlaces, ventana } = montar(t, { rutas: LISTAS });
  const abiertas = t.mock.method(ventana, 'open', () => null);
  await mostrar(enlaces, false);
  await pulsarAccion('go', 0);
  assert.deepEqual(abiertas.mock.calls.map((llamada) => llamada.arguments), [['https://jira.test', '_blank', 'noopener']]);
});

test('pulsar fuera de los botones de la lista no hace nada', async (t) => {
  const { enlaces, llamadas } = montar(t, { rutas: LISTAS });
  await mostrar(enlaces, false);
  await pulsar('lista-de-enlaces');
  assert.equal(llamadas.length, 2);
});

test('las notas se abren en su ventana con su Markdown; se cierran con la X o pulsando fuera, no pulsando dentro', async (t) => {
  const { enlaces } = montar(t, { rutas: LISTAS });
  await mostrar(enlaces, false);
  await pulsarAccion('notes');
  assert.deepEqual([pieza('ventana-de-notas').hidden, pieza('titulo-de-las-notas').textContent, pieza('cuerpo-de-las-notas').innerHTML], [false, 'Jira', '<p><strong>Entrar</strong> con la cuenta</p>']);
  pieza('cuerpo-de-las-notas').dispatchEvent(new window.MouseEvent('mousedown', { bubbles: true }));
  assert.equal(pieza('ventana-de-notas').hidden, false);
  pieza('ventana-de-notas').dispatchEvent(new window.MouseEvent('mousedown', { bubbles: true }));
  assert.equal(pieza('ventana-de-notas').hidden, true);
  await pulsarAccion('notes');
  await pulsar('cerrar-notas');
  assert.equal(pieza('ventana-de-notas').hidden, true);
});

test('el botón de actualizar recarga una sola vez aunque se pulse varias, y se apaga mientras', async (t) => {
  const { enlaces, llamadas } = montar(t, { rutas: LISTAS });
  await mostrar(enlaces, false);
  llamadas.length = 0;
  const boton = pieza('recargar-enlaces');
  boton.click();
  boton.click();
  assert.deepEqual([boton.disabled, boton.classList.contains('loading')], [true, true]);
  await asentar();
  assert.deepEqual([llamadas.map(({ clave }) => clave), boton.disabled, boton.classList.contains('loading')], [['GET /api/access/projects', 'GET /api/links'], false, false]);
});
