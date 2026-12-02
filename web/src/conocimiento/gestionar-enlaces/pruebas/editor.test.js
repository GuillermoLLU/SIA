import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { elegirFichero, elegirProyecto, imagenFalsa, lectorDeVerdad, lectorQueFalla, lienzoFalso, llamadasA, montar, mostrar, pieza, pulsar } from './ayudantes.js';
import { CREADO_4, ENLACES, LISTAS, SIN_TITULO } from './constantes.js';

test('«Añadir enlace» abre el editor vacío, en el primer proyecto y sin Eliminar', async (t) => {
  const { enlaces, lados } = montar(t, { rutas: LISTAS });
  await mostrar(enlaces, true);
  await pulsar('[data-act="add"]');
  assert.deepEqual([lados, pieza('#link-f-title').value, pieza('#link-f-url').value, pieza('#link-f-notes').value, pieza('#link-f-delete').hidden, pieza('#link-f-project [name="project"]').value, pieza('#link-f-image-prev').innerHTML], [[true], '', '', '', true, '1', '']);
});

test('guardar un alta la manda con lo escrito, cierra el editor y recarga la lista; con doble clic, una sola vez', async (t) => {
  const { enlaces, llamadas, lados } = montar(t, { rutas: { ...LISTAS, 'POST /api/links': () => CREADO_4 } });
  await mostrar(enlaces, true);
  await pulsar('[data-act="add"]');
  elegirProyecto('2');
  Object.assign(pieza('#link-f-title'), { value: ' Wiki ' });
  Object.assign(pieza('#link-f-url'), { value: 'https://wiki.test ' });
  Object.assign(pieza('#link-f-notes'), { value: ' **ojo** ' });
  llamadas.length = 0;
  pieza('#link-f-save').click();
  pieza('#link-f-save').click();
  await asentar();
  assert.deepEqual(llamadasA(llamadas), [['POST /api/links', { project_id: 2, title: 'Wiki', url: 'https://wiki.test', image: null, notes: '**ojo**' }], ['GET /api/access/projects', undefined], ['GET /api/links', undefined]]);
  assert.deepEqual(lados, [true, false]);
});

test('si el bridge no lo guarda, dice su motivo y deja el editor abierto con lo escrito', async (t) => {
  const { enlaces, lados } = montar(t, { rutas: { ...LISTAS, 'POST /api/links': () => ({ status: 400, body: { error: SIN_TITULO } }) } });
  await mostrar(enlaces, true);
  await pulsar('[data-act="add"]');
  Object.assign(pieza('#link-f-title'), { value: 'x'.repeat(121) });
  await pulsar('#link-f-save');
  assert.deepEqual([pieza('#link-f-err').hidden, pieza('#link-f-err').textContent, pieza('#link-f-title').value, lados], [false, SIN_TITULO, 'x'.repeat(121), [true]]);
  await pulsar('[data-act="add"]');
  assert.equal(pieza('#link-f-err').hidden, true);
});

test('el lápiz abre el editor con el enlace y Eliminar; guardar manda el cambio de ese enlace', async (t) => {
  const { enlaces, llamadas } = montar(t, { rutas: { ...LISTAS, 'PUT /api/links/2': () => CREADO_4 } });
  await mostrar(enlaces, true);
  await pulsar('[data-act="edit"][data-i="1"]');
  assert.deepEqual([pieza('#link-f-title').value, pieza('#link-f-url').value, pieza('#link-f-notes').value, pieza('#link-f-delete').hidden, pieza('#link-f-project [name="project"]').value, pieza('#link-f-image-info').textContent, pieza('#link-f-image-clear').hidden], [ENLACES[1].title, ENLACES[1].url, '  ', false, '2', '0 KB', false]);
  llamadas.length = 0;
  await pulsar('#link-f-save');
  assert.deepEqual(llamadasA(llamadas)[0], ['PUT /api/links/2', { project_id: 2, title: '😀 Portal <b>', url: 'https://portal.test', image: ENLACES[1].image, notes: null }]);
});

test('un enlace sin notas y de un conocimiento que no se ve se edita con las notas vacías y pidiendo elegir el conocimiento', async (t) => {
  const { enlaces } = montar(t, { rutas: LISTAS });
  await mostrar(enlaces, true);
  await pulsar('[data-act="edit"][data-i="2"]');
  assert.deepEqual([pieza('#link-f-notes').value, pieza('#link-f-project-btn').textContent], ['', 'Elige el conocimiento']);
});

test('si el bridge no guarda el cambio, dice su motivo', async (t) => {
  const { enlaces } = montar(t, { rutas: { ...LISTAS, 'PUT /api/links/1': () => ({ status: 409, body: { error: 'Ya hay un enlace con ese título en ese conocimiento.' } }) } });
  await mostrar(enlaces, true);
  await pulsar('[data-act="edit"][data-i="0"]');
  await pulsar('#link-f-save');
  assert.equal(pieza('#link-f-err').textContent, 'Ya hay un enlace con ese título en ese conocimiento.');
});

test('Eliminar pide confirmarlo con su título y, si se confirma, lo borra, cierra y recarga', async (t) => {
  const { enlaces, llamadas, confirmaciones, lados } = montar(t, { rutas: { ...LISTAS, 'DELETE /api/links/2': () => ({ status: 200, body: { ok: true } }) } });
  await mostrar(enlaces, true);
  await pulsar('[data-act="edit"][data-i="1"]');
  llamadas.length = 0;
  await pulsar('#link-f-delete');
  assert.deepEqual(confirmaciones, [['Eliminar enlace', 'Se eliminará <strong>😀 Portal &lt;b&gt;</strong> para todo el equipo. No se puede deshacer.', 'Eliminar']]);
  assert.deepEqual([llamadas.map(({ clave }) => clave), lados], [['DELETE /api/links/2', 'GET /api/access/projects', 'GET /api/links'], [true, false]]);
});

test('pulsar Eliminar varias veces pregunta y borra una sola vez', async (t) => {
  const { enlaces, llamadas, confirmaciones } = montar(t, { rutas: { ...LISTAS, 'DELETE /api/links/2': () => ({ status: 200, body: { ok: true } }) } });
  await mostrar(enlaces, true);
  await pulsar('[data-act="edit"][data-i="1"]');
  pieza('#link-f-delete').click();
  pieza('#link-f-delete').click();
  await asentar();
  assert.deepEqual([confirmaciones.length, llamadas.filter(({ clave }) => clave.startsWith('DELETE')).length], [1, 1]);
});

test('si no se confirma, no borra nada', async (t) => {
  const { enlaces, llamadas } = montar(t, { rutas: LISTAS, confirmar: false });
  await mostrar(enlaces, true);
  await pulsar('[data-act="edit"][data-i="0"]');
  llamadas.length = 0;
  await pulsar('#link-f-delete');
  assert.deepEqual(llamadas, []);
});

test('si no se puede borrar, dice su motivo', async (t) => {
  const { enlaces } = montar(t, { rutas: { ...LISTAS, 'DELETE /api/links/1': () => ({ status: 403, body: { error: 'Sin acceso a ese enlace.' } }) } });
  await mostrar(enlaces, true);
  await pulsar('[data-act="edit"][data-i="0"]');
  await pulsar('#link-f-delete');
  assert.equal(pieza('#link-f-err').textContent, 'Sin acceso a ese enlace.');
});

test('Cancelar cierra el editor sin mandar nada', async (t) => {
  const { enlaces, llamadas, lados } = montar(t, { rutas: LISTAS });
  await mostrar(enlaces, true);
  await pulsar('[data-act="add"]');
  llamadas.length = 0;
  await pulsar('#link-f-cancel');
  assert.deepEqual([llamadas, lados], [[], [true, false]]);
});

test('«Elegir imagen…» abre el selector de ficheros', async (t) => {
  const { enlaces } = montar(t, { rutas: LISTAS });
  await mostrar(enlaces, true);
  await pulsar('[data-act="add"]');
  const abierto = t.mock.method(pieza('#link-f-image'), 'click');
  await pulsar('#link-f-image-pick');
  assert.equal(abierto.mock.callCount(), 1);
});

test('una imagen grande se encoge a 256 de lado antes de guardarla y se ve con su peso; Quitar la quita', async (t) => {
  const { enlaces, llamadas, ventana } = montar(t, { rutas: { ...LISTAS, 'POST /api/links': () => CREADO_4 } });
  lectorDeVerdad(t, ventana);
  imagenFalsa(t, { ancho: 1024, alto: 512 });
  const dibujos = lienzoFalso(t, 'data:image/webp;base64,AA');
  await mostrar(enlaces, true);
  await pulsar('[data-act="add"]');
  const mientras = await elegirFichero(ventana, 'una imagen muy grande');
  assert.deepEqual([mientras, dibujos, pieza('#link-f-image-prev img').getAttribute('src'), pieza('#link-f-image-info').textContent], ['ajustando…', [['2d', 0, 0, 256, 128], ['image/webp', 0.85]], 'data:image/webp;base64,AA', '0 KB']);
  Object.assign(pieza('#link-f-title'), { value: 'Logo' });
  Object.assign(pieza('#link-f-url'), { value: 'https://logo.test' });
  llamadas.length = 0;
  await pulsar('#link-f-save');
  assert.equal(llamadasA(llamadas)[0][1].image, 'data:image/webp;base64,AA');
  await pulsar('[data-act="add"]');
  await elegirFichero(ventana, 'otra');
  await pulsar('#link-f-image-clear');
  assert.deepEqual([pieza('#link-f-image-prev').innerHTML, pieza('#link-f-image-clear').hidden, pieza('#link-f-image').value], ['', true, '']);
});

test('si encoger no la deja más ligera, aunque pese lo mismo, se queda la original', async (t) => {
  const { enlaces, ventana } = montar(t, { rutas: LISTAS });
  const original = `data:image/png;base64,${Buffer.from('pequeña').toString('base64')}`;
  lectorDeVerdad(t, ventana);
  imagenFalsa(t, { ancho: 10, alto: 10 });
  lienzoFalso(t, 'data:image/webp;base64,'.padEnd(original.length, 'A'));
  await mostrar(enlaces, true);
  await pulsar('[data-act="add"]');
  await elegirFichero(ventana, 'pequeña');
  assert.equal(pieza('#link-f-image-prev img').getAttribute('src'), original);
});

test('si el lienzo falla, se queda la imagen original', async (t) => {
  const { enlaces, ventana } = montar(t, { rutas: LISTAS });
  lectorDeVerdad(t, ventana);
  imagenFalsa(t, { ancho: 10, alto: 10 });
  await mostrar(enlaces, true);
  await pulsar('[data-act="add"]');
  await elegirFichero(ventana, 'sin lienzo');
  assert.match(pieza('#link-f-image-prev img').getAttribute('src'), /^data:image\/png;base64,/);
});

test('si el fichero no es una imagen que se pueda abrir, se queda tal cual', async (t) => {
  const { enlaces, ventana } = montar(t, { rutas: LISTAS });
  lectorDeVerdad(t, ventana);
  imagenFalsa(t, { ancho: 0, alto: 0, falla: true });
  await mostrar(enlaces, true);
  await pulsar('[data-act="add"]');
  await elegirFichero(ventana, 'rara');
  assert.match(pieza('#link-f-image-prev img').getAttribute('src'), /^data:image\/png;base64,/);
});

test('si no se puede leer el fichero, lo dice; sin fichero elegido, nada', async (t) => {
  const { enlaces, ventana } = montar(t, { rutas: LISTAS });
  lectorQueFalla(t);
  await mostrar(enlaces, true);
  await pulsar('[data-act="add"]');
  await elegirFichero(ventana);
  assert.equal(pieza('#link-f-image-info').textContent, '');
  await elegirFichero(ventana, 'ilegible');
  assert.deepEqual([pieza('#link-f-image-info').textContent, pieza('#link-f-image-prev').innerHTML], ['no se pudo leer el fichero', '']);
});

test('en el formulario se elige el proyecto con su selector', async (t) => {
  const { enlaces } = montar(t, { rutas: LISTAS });
  await mostrar(enlaces, true);
  await pulsar('[data-act="add"]');
  await pulsar('#link-f-project-btn');
  assert.equal(pieza('#link-f-project-btn').getAttribute('aria-expanded'), 'true');
  await pulsar('#link-f-project [data-pick-opt="2"]');
  assert.equal(pieza('#link-f-project [name="project"]').value, '2');
});
