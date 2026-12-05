import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { abrirProyectos, botonDeProyecto, elegirFichero, elegirProyecto, imagenFalsa, lectorDeVerdad, lectorQueFalla, lienzoFalso, llamadasA, montar, mostrar, pieza, proyectoElegido, pulsar, pulsarAccion } from './ayudantes.js';
import { CREADO_4, ENLACES, LISTAS, SIN_TITULO } from './constantes.js';

test('«Añadir enlace» abre el editor vacío, en el primer proyecto y sin Eliminar', async (t) => {
  const { enlaces, lados } = montar(t, { rutas: LISTAS });
  await mostrar(enlaces, true);
  await pulsarAccion('add');
  assert.deepEqual([lados, pieza('titulo-del-enlace').value, pieza('url-del-enlace').value, pieza('notas-del-enlace').value, pieza('eliminar-enlace').hidden, proyectoElegido(), pieza('imagen-del-enlace').innerHTML], [[true], '', '', '', true, '1', '']);
});

test('guardar un alta la manda con lo escrito, cierra el editor y recarga la lista; con doble clic, una sola vez', async (t) => {
  const { enlaces, llamadas, lados } = montar(t, { rutas: { ...LISTAS, 'POST /api/links': () => CREADO_4 } });
  await mostrar(enlaces, true);
  await pulsarAccion('add');
  await elegirProyecto('2');
  Object.assign(pieza('titulo-del-enlace'), { value: ' Wiki ' });
  Object.assign(pieza('url-del-enlace'), { value: 'https://wiki.test ' });
  Object.assign(pieza('notas-del-enlace'), { value: ' **ojo** ' });
  llamadas.length = 0;
  pieza('guardar-enlace').click();
  pieza('guardar-enlace').click();
  await asentar();
  assert.deepEqual(llamadasA(llamadas), [['POST /api/links', { project_id: 2, title: 'Wiki', url: 'https://wiki.test', image: null, notes: '**ojo**' }], ['GET /api/access/projects', undefined], ['GET /api/links', undefined]]);
  assert.deepEqual(lados, [true, false]);
});

test('si el bridge no lo guarda, dice su motivo y deja el editor abierto con lo escrito', async (t) => {
  const { enlaces, lados } = montar(t, { rutas: { ...LISTAS, 'POST /api/links': () => ({ status: 400, body: { error: SIN_TITULO } }) } });
  await mostrar(enlaces, true);
  await pulsarAccion('add');
  Object.assign(pieza('titulo-del-enlace'), { value: 'x'.repeat(121) });
  await pulsar('guardar-enlace');
  assert.deepEqual([pieza('error-del-enlace').hidden, pieza('error-del-enlace').textContent, pieza('titulo-del-enlace').value, lados], [false, SIN_TITULO, 'x'.repeat(121), [true]]);
  await pulsarAccion('add');
  assert.equal(pieza('error-del-enlace').hidden, true);
});

test('el lápiz abre el editor con el enlace y Eliminar; guardar manda el cambio de ese enlace', async (t) => {
  const { enlaces, llamadas } = montar(t, { rutas: { ...LISTAS, 'PUT /api/links/2': () => CREADO_4 } });
  await mostrar(enlaces, true);
  await pulsarAccion('edit', 1);
  assert.deepEqual([pieza('titulo-del-enlace').value, pieza('url-del-enlace').value, pieza('notas-del-enlace').value, pieza('eliminar-enlace').hidden, proyectoElegido(), pieza('aviso-de-imagen').textContent, pieza('quitar-imagen').hidden], [ENLACES[1].title, ENLACES[1].url, '  ', false, '2', '0 KB', false]);
  llamadas.length = 0;
  await pulsar('guardar-enlace');
  assert.deepEqual(llamadasA(llamadas)[0], ['PUT /api/links/2', { project_id: 2, title: '😀 Portal <b>', url: 'https://portal.test', image: ENLACES[1].image, notes: null }]);
});

test('un enlace sin notas y de un conocimiento que no se ve se edita con las notas vacías y pidiendo elegir el conocimiento', async (t) => {
  const { enlaces } = montar(t, { rutas: LISTAS });
  await mostrar(enlaces, true);
  await pulsarAccion('edit', 2);
  assert.deepEqual([pieza('notas-del-enlace').value, botonDeProyecto().textContent], ['', 'Elige el conocimiento']);
});

test('si el bridge no guarda el cambio, dice su motivo', async (t) => {
  const { enlaces } = montar(t, { rutas: { ...LISTAS, 'PUT /api/links/1': () => ({ status: 409, body: { error: 'Ya hay un enlace con ese título en ese conocimiento.' } }) } });
  await mostrar(enlaces, true);
  await pulsarAccion('edit', 0);
  await pulsar('guardar-enlace');
  assert.equal(pieza('error-del-enlace').textContent, 'Ya hay un enlace con ese título en ese conocimiento.');
});

test('Eliminar pide confirmarlo con su título y, si se confirma, lo borra, cierra y recarga', async (t) => {
  const { enlaces, llamadas, confirmaciones, lados } = montar(t, { rutas: { ...LISTAS, 'DELETE /api/links/2': () => ({ status: 200, body: { ok: true } }) } });
  await mostrar(enlaces, true);
  await pulsarAccion('edit', 1);
  llamadas.length = 0;
  await pulsar('eliminar-enlace');
  assert.deepEqual(confirmaciones, [['Eliminar enlace', 'Se eliminará <strong>😀 Portal &lt;b&gt;</strong> para todo el equipo. No se puede deshacer.', 'Eliminar']]);
  assert.deepEqual([llamadas.map(({ clave }) => clave), lados], [['DELETE /api/links/2', 'GET /api/access/projects', 'GET /api/links'], [true, false]]);
});

test('pulsar Eliminar varias veces pregunta y borra una sola vez', async (t) => {
  const { enlaces, llamadas, confirmaciones } = montar(t, { rutas: { ...LISTAS, 'DELETE /api/links/2': () => ({ status: 200, body: { ok: true } }) } });
  await mostrar(enlaces, true);
  await pulsarAccion('edit', 1);
  pieza('eliminar-enlace').click();
  pieza('eliminar-enlace').click();
  await asentar();
  assert.deepEqual([confirmaciones.length, llamadas.filter(({ clave }) => clave.startsWith('DELETE')).length], [1, 1]);
});

test('si no se confirma, no borra nada', async (t) => {
  const { enlaces, llamadas } = montar(t, { rutas: LISTAS, confirmar: false });
  await mostrar(enlaces, true);
  await pulsarAccion('edit', 0);
  llamadas.length = 0;
  await pulsar('eliminar-enlace');
  assert.deepEqual(llamadas, []);
});

test('si no se puede borrar, dice su motivo', async (t) => {
  const { enlaces } = montar(t, { rutas: { ...LISTAS, 'DELETE /api/links/1': () => ({ status: 403, body: { error: 'Sin acceso a ese enlace.' } }) } });
  await mostrar(enlaces, true);
  await pulsarAccion('edit', 0);
  await pulsar('eliminar-enlace');
  assert.equal(pieza('error-del-enlace').textContent, 'Sin acceso a ese enlace.');
});

test('Cancelar cierra el editor sin mandar nada', async (t) => {
  const { enlaces, llamadas, lados } = montar(t, { rutas: LISTAS });
  await mostrar(enlaces, true);
  await pulsarAccion('add');
  llamadas.length = 0;
  await pulsar('cancelar-enlace');
  assert.deepEqual([llamadas, lados], [[], [true, false]]);
});

test('«Elegir imagen…» abre el selector de ficheros', async (t) => {
  const { enlaces } = montar(t, { rutas: LISTAS });
  await mostrar(enlaces, true);
  await pulsarAccion('add');
  const abierto = t.mock.method(pieza('fichero-de-imagen'), 'click');
  await pulsar('elegir-imagen');
  assert.equal(abierto.mock.callCount(), 1);
});

test('una imagen grande se encoge a 256 de lado antes de guardarla y se ve con su peso; Quitar la quita', async (t) => {
  const { enlaces, llamadas, ventana } = montar(t, { rutas: { ...LISTAS, 'POST /api/links': () => CREADO_4 } });
  lectorDeVerdad(t, ventana);
  imagenFalsa(t, { ancho: 1024, alto: 512 });
  const dibujos = lienzoFalso(t, 'data:image/webp;base64,AA');
  await mostrar(enlaces, true);
  await pulsarAccion('add');
  const mientras = await elegirFichero(ventana, 'una imagen muy grande');
  assert.deepEqual([mientras, dibujos, pieza('vista-previa').getAttribute('src'), pieza('aviso-de-imagen').textContent], ['ajustando…', [['2d', 0, 0, 256, 128], ['image/webp', 0.85]], 'data:image/webp;base64,AA', '0 KB']);
  Object.assign(pieza('titulo-del-enlace'), { value: 'Logo' });
  Object.assign(pieza('url-del-enlace'), { value: 'https://logo.test' });
  llamadas.length = 0;
  await pulsar('guardar-enlace');
  assert.equal(llamadasA(llamadas)[0][1].image, 'data:image/webp;base64,AA');
  await pulsarAccion('add');
  await elegirFichero(ventana, 'otra');
  await pulsar('quitar-imagen');
  assert.deepEqual([pieza('imagen-del-enlace').innerHTML, pieza('quitar-imagen').hidden, pieza('fichero-de-imagen').value], ['', true, '']);
});

test('si encoger no la deja más ligera, aunque pese lo mismo, se queda la original', async (t) => {
  const { enlaces, ventana } = montar(t, { rutas: LISTAS });
  const original = `data:image/png;base64,${Buffer.from('pequeña').toString('base64')}`;
  lectorDeVerdad(t, ventana);
  imagenFalsa(t, { ancho: 10, alto: 10 });
  lienzoFalso(t, 'data:image/webp;base64,'.padEnd(original.length, 'A'));
  await mostrar(enlaces, true);
  await pulsarAccion('add');
  await elegirFichero(ventana, 'pequeña');
  assert.equal(pieza('vista-previa').getAttribute('src'), original);
});

test('si el lienzo falla, se queda la imagen original', async (t) => {
  const { enlaces, ventana } = montar(t, { rutas: LISTAS });
  lectorDeVerdad(t, ventana);
  imagenFalsa(t, { ancho: 10, alto: 10 });
  await mostrar(enlaces, true);
  await pulsarAccion('add');
  await elegirFichero(ventana, 'sin lienzo');
  assert.match(pieza('vista-previa').getAttribute('src'), /^data:image\/png;base64,/);
});

test('si el fichero no es una imagen que se pueda abrir, se queda tal cual', async (t) => {
  const { enlaces, ventana } = montar(t, { rutas: LISTAS });
  lectorDeVerdad(t, ventana);
  imagenFalsa(t, { ancho: 0, alto: 0, falla: true });
  await mostrar(enlaces, true);
  await pulsarAccion('add');
  await elegirFichero(ventana, 'rara');
  assert.match(pieza('vista-previa').getAttribute('src'), /^data:image\/png;base64,/);
});

test('si no se puede leer el fichero, lo dice; sin fichero elegido, nada', async (t) => {
  const { enlaces, ventana } = montar(t, { rutas: LISTAS });
  lectorQueFalla(t);
  await mostrar(enlaces, true);
  await pulsarAccion('add');
  await elegirFichero(ventana);
  assert.equal(pieza('aviso-de-imagen').textContent, '');
  await elegirFichero(ventana, 'ilegible');
  assert.deepEqual([pieza('aviso-de-imagen').textContent, pieza('imagen-del-enlace').innerHTML], ['no se pudo leer el fichero', '']);
});

test('en el formulario se elige el proyecto con su selector', async (t) => {
  const { enlaces } = montar(t, { rutas: LISTAS });
  await mostrar(enlaces, true);
  await pulsarAccion('add');
  await abrirProyectos();
  assert.equal(botonDeProyecto().getAttribute('aria-expanded'), 'true');
  await elegirProyecto('2');
  assert.equal(proyectoElegido(), '2');
});
