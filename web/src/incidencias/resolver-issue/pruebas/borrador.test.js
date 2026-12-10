import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { error, escribir, llamadasA, montar, pulsar } from './ayudantes.js';

test('lo escrito se guarda solo un momento después de dejar de teclear, una vez, y el pie dice cuándo', async (t) => {
  const { f, llamadas } = await montar(t);
  t.mock.timers.enable({ apis: ['setTimeout'] });
  escribir(f(), 'note', 'Se relanza');
  t.mock.timers.tick(500);
  escribir(f(), 'note', 'Se relanza la cola');
  t.mock.timers.tick(799);
  await asentar();
  assert.deepEqual(llamadasA(llamadas, 'PUT /api/issues/INC1/draft'), []);
  t.mock.timers.tick(1);
  await asentar();
  assert.deepEqual(llamadasA(llamadas, 'PUT /api/issues/INC1/draft').map((cuerpo) => cuerpo.note), ['Se relanza la cola']);
  assert.match(f().querySelector('[data-autosave]').textContent, /^Borrador guardado 28\/10 \d\d:21$/);
});

test('si no se puede guardar, el pie lo dice con el motivo del bridge; escribir quita el aviso de lo que faltaba', async (t) => {
  const { f } = await montar(t, { rutas: { 'PUT /api/issues/INC1/draft': () => ({ status: 400, body: { error: 'Un texto pasa de 20.000 caracteres.' } }) } });
  await pulsar(f().querySelector('[data-step-next]'));
  f().querySelector('.iss-act-err').hidden = false;
  f().querySelector('.iss-act-err').textContent = 'Algo';
  t.mock.timers.enable({ apis: ['setTimeout'] });
  escribir(f(), 'note', 'x'.repeat(20_001));
  assert.equal(error(f()), null);
  t.mock.timers.tick(800);
  await asentar();
  assert.equal(f().querySelector('[data-autosave]').textContent, 'No se ha podido guardar el borrador: Un texto pasa de 20.000 caracteres.');
});

test('al cerrar, lo pendiente de guardar se guarda ya', async (t) => {
  const { f, llamadas, resolver } = await montar(t);
  t.mock.timers.enable({ apis: ['setTimeout'] });
  escribir(f(), 'note', 'Pendiente');
  resolver.cerrar();
  await asentar();
  assert.deepEqual(llamadasA(llamadas, 'PUT /api/issues/INC1/draft').map((cuerpo) => cuerpo.note), ['Pendiente']);
  resolver.cerrar();
  t.mock.timers.tick(1000);
  await asentar();
  assert.equal(llamadasA(llamadas, 'PUT /api/issues/INC1/draft').length, 1);
});

test('escribir en el editor pone al día su campo, su barra y, en una pregunta, las imágenes que nombra', async (t) => {
  const { f } = await montar(t);
  escribir(f(), 'note', 'x'.repeat(200));
  assert.deepEqual([f().elements.note.value.length, f().querySelector('[data-meter="note"]').dataset.level], [200, 'good']);
  const editor = escribir(f(), 'what', 'w');
  assert.deepEqual([f().elements.what.value, f().querySelector('[data-meter="what"]').dataset.level, editor.isConnected], ['w', 'low', true]);
  const fichero = f().querySelector('[data-file]');
  fichero.dispatchEvent(new window.Event('input', { bubbles: true }));
  f().elements.lang[1].checked = true;
  f().elements.lang[1].dispatchEvent(new window.Event('input', { bubbles: true }));
  assert.equal(f().elements.lang.value, 'en');
});
