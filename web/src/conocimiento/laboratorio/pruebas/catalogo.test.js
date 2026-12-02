import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { claves, entrar, montar, pieza, pulsar, retenida, tarjetas } from './ayudantes.js';
import { AGENTE, CAMBIAN, CLAVE, COPIA, HECHO, LECTURAS, NO_DEJA, SIN_VISTA, SKILLS } from './constantes.js';

test('el catálogo: «Nueva skill», los borradores y las skills con sus etiquetas, todo escapado', async (t) => {
  const montado = montar(t);
  await entrar(montado);
  assert.deepEqual(claves(montado.llamadas), ['GET /api/skills', 'GET /api/drafts', 'GET /api/groups']);
  assert.deepEqual(tarjetas().map((tarjeta) => [...tarjeta.children].map((parte) => parte.textContent.trim())), [['prisa', 'borrador', 'Trabajo en curso, aún sin publicar.', 'prisa'], ['FAQ <b>', 'dataSISU', 'Preguntas', 'faq · v1.2.0'], ['Jira', 'offComún', '', 'jira · v1.0.0']]);
  assert.deepEqual([...document.querySelectorAll('#lab-cards .badge')].map((marca) => [marca.className.trim(), marca.title]), [['badge draft', 'borrador'], ['badge', 'data'], ['badge scope', 'SISU'], ['badge off', 'off'], ['badge scope', 'Común']]);
  assert.deepEqual([pieza('#lab-cards').firstElementChild.className, pieza('#lab-cards').firstElementChild.innerHTML, pieza('#lab-cards b'), pieza('#lab-status').textContent], ['lab-card new', '<span class="plus">+</span><span>Nueva skill</span>', null, '']);
  assert.deepEqual([...tarjetas()[1].children].map((parte) => parte.className), ['lab-card-title', 'lab-card-tags', 'lab-card-desc', 'lab-card-meta']);
  assert.deepEqual(JSON.parse(montado.guardado.get(CLAVE)), { skills: SKILLS, drafts: ['prisa'] });
});

test('sin ninguna skill ni borrador, lo dice y deja crear la primera', async (t) => {
  const montado = montar(t, { rutas: { ...LECTURAS, 'GET /api/skills': () => ({ status: 200, body: [] }), 'GET /api/drafts': () => ({ status: 200, body: [] }) } });
  await entrar(montado);
  assert.deepEqual([pieza('#lab-cards p').textContent, pieza('#lab-cards .empty-state .lab-card.new') !== null, pieza('#lab-cards svg').getAttribute('width'), pieza('#lab-cards svg').getAttribute('stroke-width'), pieza('#lab-cards svg').children.length], ['No tienes aún ninguna skill definida.', true, '38', '1.5', 3]);
});

test('mientras carga enseña la última copia y que está actualizando', async (t) => {
  const lenta = retenida({ status: 200, body: SKILLS });
  const montado = montar(t, { rutas: { ...LECTURAS, 'GET /api/skills': lenta.ruta }, copia: JSON.stringify(COPIA) });
  montado.laboratorio.mostrar();
  assert.deepEqual([tarjetas().length, pieza('#lab-status').textContent], [2, 'actualizando skills…']);
  await lenta.soltar();
  assert.deepEqual([tarjetas().length, pieza('#lab-status').textContent], [3, '']);
});

test('al cambiar los permisos lo pone al día sin enseñar la copia: deja lo que hubiera hasta lo leído', async (t) => {
  const lenta = retenida({ status: 200, body: SKILLS });
  const montado = montar(t, { rutas: { ...LECTURAS, 'GET /api/skills': lenta.ruta }, copia: JSON.stringify(COPIA) });
  montado.laboratorio.alRevisarPermisos(CAMBIAN);
  assert.deepEqual([tarjetas().length, pieza('#lab-status').textContent], [0, 'actualizando skills…']);
  await lenta.soltar();
  assert.equal(tarjetas().length, 3);
});

for (const cambio of [{ quiet: false }, { changed: false }, { lab: false }]) {
  test(`si al revisar los permisos no toca, no lo relee: ${JSON.stringify(cambio)}`, async (t) => {
    const montado = montar(t);
    await montado.laboratorio.alRevisarPermisos({ ...CAMBIAN, ...cambio });
    assert.deepEqual(montado.llamadas, []);
  });
}

for (const copia of ['{roto', 'null', undefined]) {
  test(`sin copia que valga, espera a lo leído: ${copia}`, async (t) => {
    const montado = montar(t, { copia });
    const mostrando = montado.laboratorio.mostrar();
    assert.equal(pieza('#lab-cards').innerHTML.trim(), '');
    await mostrando;
    assert.equal(tarjetas().length, 3);
  });
}

test('una copia sin borradores o sin skills también se enseña', async (t) => {
  const lenta = retenida({ status: 200, body: SKILLS });
  const montado = montar(t, { rutas: { ...LECTURAS, 'GET /api/skills': lenta.ruta }, copia: '{}' });
  montado.laboratorio.mostrar();
  assert.equal(pieza('#lab-cards p').textContent, 'No tienes aún ninguna skill definida.');
  await lenta.soltar();
});

test('si no se puede leer y hay copia, la deja y lo dice', async (t) => {
  const con = montar(t, { rutas: { ...LECTURAS, 'GET /api/groups': () => NO_DEJA }, copia: JSON.stringify(COPIA) });
  await entrar(con);
  assert.deepEqual([tarjetas().length, pieza('#lab-status').textContent], [2, 'sin conexión — mostrando la última copia']);
});

test('si no se puede leer y no hay copia, el motivo escapado', async (t) => {
  const montado = montar(t, { rutas: { ...LECTURAS, 'GET /api/groups': () => NO_DEJA } });
  await entrar(montado);
  assert.deepEqual([pieza('#lab-cards').innerHTML, pieza('#lab-status').textContent], ['<div class="lab-card-desc">Error cargando el catálogo: La base &lt;no&gt; deja</div>', '']);
});

test('sin el Laboratorio, lo explica y esconde «Actualizar», aunque haya copia; al volver a tenerlo, sale', async (t) => {
  const respuestas = [SIN_VISTA, { status: 200, body: SKILLS }];
  const montado = montar(t, { rutas: { ...LECTURAS, 'GET /api/skills': () => respuestas.shift() }, permisos: AGENTE, copia: JSON.stringify(COPIA) });
  await entrar(montado);
  assert.deepEqual([pieza('#lab-cards h3').textContent, pieza('#lab-cards svg').getAttribute('width'), pieza('#lab-cards svg').getAttribute('stroke-width'), pieza('#lab-cards svg').children.length, pieza('#lab-refresh').hidden, pieza('#lab-status').textContent], ['Sin acceso al Laboratorio', '34', '1.6', 2, true, '']);
  assert.match(pieza('#lab-cards .lab-locked p').textContent.replace(/\s+/g, ' '), /^ El Laboratorio permite crear, editar y publicar skills/);
  await montado.laboratorio.alRevisarPermisos(CAMBIAN);
  assert.deepEqual([tarjetas().length, pieza('#lab-refresh').hidden], [3, false]);
});

test('«Actualizar» baja las skills, pone al día la paleta y el catálogo una sola vez aunque se pulse varias, y lo avisa un rato', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const lenta = retenida({ status: 200, body: { ok: true, skills: [{ id: 'faq' }] } });
  const montado = montar(t, { rutas: { ...LECTURAS, 'POST /api/skills/refresh': lenta.ruta } });
  const boton = pieza('#lab-refresh');
  boton.click();
  boton.click();
  assert.deepEqual([boton.disabled, boton.classList.contains('loading'), pieza('#lab-status').textContent], [true, true, 'actualizando skills…']);
  await lenta.soltar();
  assert.deepEqual([claves(montado.llamadas), montado.avisos, boton.disabled, boton.classList.contains('loading'), pieza('#lab-status').textContent], [['POST /api/skills/refresh', 'GET /api/skills', 'GET /api/drafts', 'GET /api/groups'], [['actualizar', [{ id: 'faq' }]]], false, false, 'catálogo actualizado ✓']);
  t.mock.timers.tick(2499);
  assert.equal(pieza('#lab-status').textContent, 'catálogo actualizado ✓');
  t.mock.timers.tick(1);
  assert.equal(pieza('#lab-status').textContent, '');
});

test('el aviso de actualizado no borra otro que haya salido después', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  montar(t, { rutas: { ...LECTURAS, 'POST /api/skills/refresh': () => ({ status: 200, body: HECHO.body }) } });
  await pulsar('#lab-refresh');
  pieza('#lab-status').textContent = 'otro';
  t.mock.timers.tick(2500);
  assert.equal(pieza('#lab-status').textContent, 'otro');
});

test('si no se puede actualizar, dice por qué y deja volver a intentarlo', async (t) => {
  montar(t, { rutas: { 'POST /api/skills/refresh': () => NO_DEJA } });
  await pulsar('#lab-refresh');
  await asentar();
  assert.deepEqual([pieza('#lab-status').textContent, pieza('#lab-refresh').disabled], ['error: La base <no> deja', false]);
});
