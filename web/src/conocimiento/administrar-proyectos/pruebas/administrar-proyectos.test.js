import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { sinRed } from '../../../ui/pruebas/ayudantes-red.js';
import { estado, filas, montar, pieza, pulsar, pulsarTecla } from './ayudantes.js';
import { FILAS, NOMBRES, PROYECTOS, SIN_NOMBRE } from './constantes.js';

test('al entrar en Administración pide los proyectos y los pinta con sus entradas, sin dejar pasar su HTML', async (t) => {
  const { llamadas } = montar(t, { rutas: { 'GET /api/admin/projects': () => ({ status: 200, body: PROYECTOS }) } });
  await pulsar('.settings-box[data-pane="administracion"]');
  assert.deepEqual([llamadas.map(({ clave }) => clave), filas()], [['GET /api/admin/projects'], FILAS]);
  assert.equal(pieza('#project-list b'), null);
  assert.deepEqual([...pieza('#project-list').childNodes].map((nodo) => nodo.nodeName), ['LI', 'LI', 'LI']);
});

test('sin proyectos lo dice', async (t) => {
  montar(t, { rutas: { 'GET /api/admin/projects': () => ({ status: 200, body: [] }) } });
  await pulsar('.settings-box[data-pane="administracion"]');
  assert.deepEqual(filas(), ['Aún no hay proyectos.']);
});

test('si no se pueden cargar, lo dice con el motivo; sin red, también', async (t) => {
  montar(t, { rutas: { 'GET /api/admin/projects': () => ({ status: 403, body: { error: 'Tu clave de poder no abre la Administración.' } }) } });
  await pulsar('.settings-box[data-pane="administracion"]');
  assert.deepEqual(estado(), ['no se pudieron cargar: Tu clave de poder no abre la Administración.', 'settings-status bad']);
});

test('sin red al cargar, lo dice', async (t) => {
  montar(t, { rutas: { 'GET /api/admin/projects': sinRed } });
  await pulsar('.settings-box[data-pane="administracion"]');
  assert.deepEqual(estado(), ['no se pudieron cargar: Failed to fetch', 'settings-status bad']);
});

for (const nombre of NOMBRES) {
  test(`crear manda el nombre tal cual se escribe, vacía el campo, recarga la lista y avisa: ${JSON.stringify(nombre).slice(0, 30)}`, async (t) => {
    const { llamadas, avisos } = montar(t, { rutas: { 'POST /api/admin/projects': () => ({ status: 200, body: { id: 4, name: nombre.trim(), entries: 0 } }), 'GET /api/admin/projects': () => ({ status: 200, body: PROYECTOS }) } });
    pieza('#project-name').value = nombre;
    await pulsar('#project-add');
    assert.deepEqual(llamadas.map(({ clave, cuerpo }) => [clave, cuerpo]), [['POST /api/admin/projects', { name: nombre }], ['GET /api/admin/projects', undefined]]);
    assert.deepEqual([pieza('#project-name').value, avisos, filas(), estado()], ['', [`Proyecto «${nombre.trim()}» creado`], FILAS, ['', 'settings-status']]);
  });
}

test('con Enter también crea; otra tecla, no', async (t) => {
  const { llamadas } = montar(t, { rutas: { 'POST /api/admin/projects': () => ({ status: 200, body: { id: 4, name: 'SGA', entries: 0 } }), 'GET /api/admin/projects': () => ({ status: 200, body: [] }) } });
  pieza('#project-name').value = 'SGA';
  await pulsarTecla('a');
  assert.deepEqual(llamadas, []);
  await pulsarTecla('Enter');
  assert.deepEqual(llamadas.map(({ clave }) => clave), ['POST /api/admin/projects', 'GET /api/admin/projects']);
});

test('pulsar varias veces Crear, o Enter, mientras se crea manda una sola alta', async (t) => {
  const freno = Promise.withResolvers();
  const { llamadas } = montar(t, { rutas: { 'POST /api/admin/projects': async () => { await freno.promise; return { status: 200, body: { id: 4, name: 'SGA', entries: 0 } }; }, 'GET /api/admin/projects': () => ({ status: 200, body: [] }) } });
  pieza('#project-name').value = 'SGA';
  pieza('#project-add').click();
  pieza('#project-add').click();
  await pulsarTecla('Enter');
  freno.resolve();
  await asentar();
  assert.deepEqual(llamadas.map(({ clave }) => clave), ['POST /api/admin/projects', 'GET /api/admin/projects']);
});

test('si el bridge no lo crea, dice su motivo y deja el nombre escrito; al reabrir Configuración se borra el aviso', async (t) => {
  const { avisos, abrirConfiguracion } = montar(t, { rutas: { 'POST /api/admin/projects': () => ({ status: 400, body: { error: SIN_NOMBRE } }) } });
  pieza('#project-name').value = 'x'.repeat(81);
  await pulsar('#project-add');
  assert.deepEqual([estado(), pieza('#project-name').value, avisos], [[SIN_NOMBRE, 'settings-status bad'], 'x'.repeat(81), []]);
  abrirConfiguracion();
  assert.deepEqual(estado(), ['', 'settings-status']);
});

test('la papelera pide confirmarlo con su nombre y sus entradas y, si se confirma, lo borra y recarga la lista', async (t) => {
  const { llamadas, confirmaciones } = montar(t, { rutas: { 'GET /api/admin/projects': () => ({ status: 200, body: PROYECTOS }), 'DELETE /api/admin/projects/1': () => ({ status: 200, body: { ok: true } }) } });
  await pulsar('.settings-box[data-pane="administracion"]');
  await pulsar('#project-list li[data-id="1"] [data-remove]');
  assert.deepEqual(confirmaciones, [['Eliminar proyecto', 'Se eliminará <strong>SISU &lt;b&gt;</strong> con sus 2 entradas, sus enlaces y sus skills, y nadie podrá verlo. Irreversible.', 'Eliminar']]);
  assert.deepEqual(llamadas.map(({ clave }) => clave), ['GET /api/admin/projects', 'DELETE /api/admin/projects/1', 'GET /api/admin/projects']);
});

test('con una sola entrada lo dice en singular', async (t) => {
  const { confirmaciones } = montar(t, { rutas: { 'GET /api/admin/projects': () => ({ status: 200, body: PROYECTOS }) }, confirmar: false });
  await pulsar('.settings-box[data-pane="administracion"]');
  await pulsar('#project-list li[data-id="2"] [data-remove]');
  assert.match(confirmaciones[0][1], /con sus 1 entrada,/);
});

test('si no se confirma, no borra nada; pulsar en la fila fuera de la papelera, tampoco', async (t) => {
  const { llamadas, confirmaciones } = montar(t, { rutas: { 'GET /api/admin/projects': () => ({ status: 200, body: PROYECTOS }) }, confirmar: false });
  await pulsar('.settings-box[data-pane="administracion"]');
  await pulsar('#project-list li[data-id="1"] .project-name');
  await pulsar('#project-list li[data-id="1"] [data-remove]');
  assert.deepEqual([confirmaciones.length, llamadas.map(({ clave }) => clave)], [1, ['GET /api/admin/projects']]);
});

test('al borrar se quita el aviso que hubiera', async (t) => {
  montar(t, { rutas: { 'GET /api/admin/projects': () => ({ status: 200, body: PROYECTOS }), 'POST /api/admin/projects': () => ({ status: 400, body: { error: SIN_NOMBRE } }), 'DELETE /api/admin/projects/1': () => ({ status: 200, body: { ok: true } }) } });
  await pulsar('.settings-box[data-pane="administracion"]');
  await pulsar('#project-add');
  assert.deepEqual(estado(), [SIN_NOMBRE, 'settings-status bad']);
  await pulsar('#project-list li[data-id="1"] [data-remove]');
  assert.deepEqual(estado(), ['', 'settings-status']);
});

test('si no se puede borrar, lo dice con el motivo', async (t) => {
  montar(t, { rutas: { 'GET /api/admin/projects': () => ({ status: 200, body: PROYECTOS }), 'DELETE /api/admin/projects/1': () => ({ status: 503, body: { error: 'La base no responde.' } }) } });
  await pulsar('.settings-box[data-pane="administracion"]');
  await pulsar('#project-list li[data-id="1"] [data-remove]');
  assert.deepEqual(estado(), ['no se pudo eliminar: La base no responde.', 'settings-status bad']);
});
