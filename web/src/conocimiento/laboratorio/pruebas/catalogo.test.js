import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { claves, entrar, fichaDe, montar, pieza, pulsar, retenida, tarjetas } from './ayudantes.js';
import { AGENTE, CAMBIAN, CLAVE, COPIA, HECHO, LECTURAS, NO_DEJA, SIN_VISTA, SKILLS } from './constantes.js';

test('el catálogo: «Nueva skill», los borradores y las skills con sus etiquetas, todo escapado', async (t) => {
  const montado = montar(t);
  await entrar(montado);
  assert.deepEqual(claves(montado.llamadas), ['GET /api/skills', 'GET /api/drafts', 'GET /api/groups']);
  assert.deepEqual(tarjetas().map(fichaDe), [['prisa', ['borrador'], 'Trabajo en curso, aún sin publicar.', 'prisa'], ['FAQ <b>', ['data', 'SISU'], 'Preguntas', 'faq · v1.2.0'], ['Jira', ['off', 'Común'], '', 'jira · v1.0.0']]);
  assert.deepEqual([pieza('crear-skill').textContent, pieza('catalogo').firstElementChild === pieza('crear-skill'), pieza('aviso-del-catalogo').textContent], ['+Nueva skill', true, '']);
  assert.deepEqual(JSON.parse(montado.guardado.get(CLAVE)), { skills: SKILLS, drafts: ['prisa'] });
});

test('sin ninguna skill ni borrador, lo dice y deja crear la primera', async (t) => {
  const montado = montar(t, { rutas: { ...LECTURAS, 'GET /api/skills': () => ({ status: 200, body: [] }), 'GET /api/drafts': () => ({ status: 200, body: [] }) } });
  await entrar(montado);
  assert.deepEqual([pieza('catalogo').textContent.includes('No tienes aún ninguna skill definida.'), pieza('crear-skill') !== null], [true, true]);
});

test('mientras carga enseña la última copia y que está actualizando', async (t) => {
  const lenta = retenida({ status: 200, body: SKILLS });
  const montado = montar(t, { rutas: { ...LECTURAS, 'GET /api/skills': lenta.ruta }, copia: JSON.stringify(COPIA) });
  montado.laboratorio.mostrar();
  assert.deepEqual([tarjetas().length, pieza('aviso-del-catalogo').textContent], [2, 'actualizando skills…']);
  await lenta.soltar();
  assert.deepEqual([tarjetas().length, pieza('aviso-del-catalogo').textContent], [3, '']);
});

test('al cambiar los permisos lo pone al día sin enseñar la copia: deja lo que hubiera hasta lo leído', async (t) => {
  const lenta = retenida({ status: 200, body: SKILLS });
  const montado = montar(t, { rutas: { ...LECTURAS, 'GET /api/skills': lenta.ruta }, copia: JSON.stringify(COPIA) });
  montado.laboratorio.alRevisarPermisos(CAMBIAN);
  assert.deepEqual([tarjetas().length, pieza('aviso-del-catalogo').textContent], [0, 'actualizando skills…']);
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
    assert.equal(pieza('catalogo').innerHTML.trim(), '');
    await mostrando;
    assert.equal(tarjetas().length, 3);
  });
}

test('una copia sin borradores o sin skills también se enseña', async (t) => {
  const lenta = retenida({ status: 200, body: SKILLS });
  const montado = montar(t, { rutas: { ...LECTURAS, 'GET /api/skills': lenta.ruta }, copia: '{}' });
  montado.laboratorio.mostrar();
  assert.match(pieza('catalogo').textContent, /No tienes aún ninguna skill definida\./);
  await lenta.soltar();
});

test('si no se puede leer y hay copia, la deja y lo dice', async (t) => {
  const con = montar(t, { rutas: { ...LECTURAS, 'GET /api/groups': () => NO_DEJA }, copia: JSON.stringify(COPIA) });
  await entrar(con);
  assert.deepEqual([tarjetas().length, pieza('aviso-del-catalogo').textContent], [2, 'sin conexión — mostrando la última copia']);
});

test('si no se puede leer y no hay copia, el motivo escapado', async (t) => {
  const montado = montar(t, { rutas: { ...LECTURAS, 'GET /api/groups': () => NO_DEJA } });
  await entrar(montado);
  assert.deepEqual([pieza('error-del-catalogo').innerHTML, pieza('aviso-del-catalogo').textContent], ['Error cargando el catálogo: La base &lt;no&gt; deja', '']);
});

test('sin el Laboratorio, lo explica y esconde «Actualizar», aunque haya copia; al volver a tenerlo, sale', async (t) => {
  const respuestas = [SIN_VISTA, { status: 200, body: SKILLS }];
  const montado = montar(t, { rutas: { ...LECTURAS, 'GET /api/skills': () => respuestas.shift() }, permisos: AGENTE, copia: JSON.stringify(COPIA) });
  await entrar(montado);
  assert.deepEqual([pieza('traer-skills').hidden, pieza('aviso-del-catalogo').textContent], [true, '']);
  assert.match(pieza('sin-laboratorio').textContent.replace(/\s+/g, ' '), /^ Sin acceso al Laboratorio El Laboratorio permite crear, editar y publicar skills/);
  await montado.laboratorio.alRevisarPermisos(CAMBIAN);
  assert.deepEqual([tarjetas().length, pieza('traer-skills').hidden], [3, false]);
});

test('«Actualizar» baja las skills, pone al día la paleta y el catálogo una sola vez aunque se pulse varias, y lo avisa un rato', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const lenta = retenida({ status: 200, body: { ok: true, skills: [{ id: 'faq' }] } });
  const montado = montar(t, { rutas: { ...LECTURAS, 'POST /api/skills/refresh': lenta.ruta } });
  const boton = pieza('traer-skills');
  boton.click();
  boton.click();
  assert.deepEqual([boton.disabled, boton.classList.contains('loading'), pieza('aviso-del-catalogo').textContent], [true, true, 'actualizando skills…']);
  await lenta.soltar();
  assert.deepEqual([claves(montado.llamadas), montado.avisos, boton.disabled, boton.classList.contains('loading'), pieza('aviso-del-catalogo').textContent], [['POST /api/skills/refresh', 'GET /api/skills', 'GET /api/drafts', 'GET /api/groups'], [['actualizar', [{ id: 'faq' }]]], false, false, 'catálogo actualizado ✓']);
  t.mock.timers.tick(2499);
  assert.equal(pieza('aviso-del-catalogo').textContent, 'catálogo actualizado ✓');
  t.mock.timers.tick(1);
  assert.equal(pieza('aviso-del-catalogo').textContent, '');
});

test('el aviso de actualizado no borra otro que haya salido después', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  montar(t, { rutas: { ...LECTURAS, 'POST /api/skills/refresh': () => ({ status: 200, body: HECHO.body }) } });
  await pulsar('traer-skills');
  pieza('aviso-del-catalogo').textContent = 'otro';
  t.mock.timers.tick(2500);
  assert.equal(pieza('aviso-del-catalogo').textContent, 'otro');
});

test('si no se puede actualizar, dice por qué y deja volver a intentarlo', async (t) => {
  montar(t, { rutas: { 'POST /api/skills/refresh': () => NO_DEJA } });
  await pulsar('traer-skills');
  await asentar();
  assert.deepEqual([pieza('aviso-del-catalogo').textContent, pieza('traer-skills').disabled], ['error: La base <no> deja', false]);
});
