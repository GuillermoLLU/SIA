import { test } from 'node:test';
import assert from 'node:assert/strict';
import { enElInforme, opcionesVisibles, pulsar } from './ayudantes.js';

test('escribir en el buscador deshace la elección y deja solo las que casan; sin ninguna, lo dice', async (t) => {
  const { f } = await enElInforme(t, 'bug');
  const busca = f().querySelector('[data-cat-search]');
  assert.equal(busca.value, 'Bug del sistema');
  busca.value = 'oper';
  busca.dispatchEvent(new window.Event('input', { bubbles: true }));
  assert.deepEqual([f().elements.category.value, opcionesVisibles(f()), busca.getAttribute('aria-expanded'), f().querySelector('.pick-list').hidden, f().querySelector('.rv-catbox-none').hidden], ['', ['operativa'], 'true', false, true]);
  busca.value = 'zzz';
  busca.dispatchEvent(new window.Event('input', { bubbles: true }));
  assert.deepEqual([opcionesVisibles(f()), f().querySelector('.rv-catbox-none').hidden], [[], false]);
});

test('pulsar el buscador abre y cierra la lista; elegir una la fija, con su texto, y vuelven a verse todas', async (t) => {
  const { f, raiz } = await enElInforme(t);
  const fuera = [];
  raiz.addEventListener('click', () => fuera.push(true));
  await pulsar(f().querySelector('[data-cat-search]'));
  assert.deepEqual([f().querySelector('.pick-list').hidden, fuera], [false, []]);
  await pulsar(f().querySelector('[data-cat-search]'));
  assert.equal(f().querySelector('.pick-list').hidden, true);
  const busca = f().querySelector('[data-cat-search]');
  busca.value = 'usu';
  busca.dispatchEvent(new window.Event('input', { bubbles: true }));
  await pulsar(f().querySelector('[data-pick-opt="usuarios"]'));
  assert.deepEqual([f().elements.category.value, busca.value, opcionesVisibles(f()), f().querySelector('.pick-list').hidden, f().querySelector('[data-pick-opt="usuarios"]').getAttribute('aria-selected')], ['usuarios', 'Usuarios <x>', ['bug', 'operativa', 'usuarios'], true, 'true']);
});

test('pulsar en otro sitio de la ventana cierra la lista; salir del buscador deja el texto de la elegida, o vacío', async (t) => {
  const { f } = await enElInforme(t, 'operativa');
  await pulsar(f().querySelector('[data-cat-search]'));
  await pulsar(f().querySelector('[data-summary]'));
  assert.equal(f().querySelector('.pick-list').hidden, true);
  const busca = f().querySelector('[data-cat-search]');
  busca.value = 'algo';
  busca.dispatchEvent(new window.FocusEvent('focusout', { bubbles: true }));
  assert.equal(busca.value, 'Error operativa');
  busca.dispatchEvent(new window.Event('input', { bubbles: true }));
  busca.dispatchEvent(new window.FocusEvent('focusout', { bubbles: true }));
  assert.equal(busca.value, '');
  f().querySelector('[data-ed="note"]').dispatchEvent(new window.FocusEvent('focusout', { bubbles: true }));
});
