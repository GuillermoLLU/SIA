import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { enElInformeCon, motivos, pulsar } from './ayudantes.js';

test('elegir NO ANALIZADA saca por qué no se analizó; buscar otra lo esconde y deja de contar', async (t) => {
  const { f } = await enElInformeCon(t, { category: '' });
  assert.deepEqual([motivos(f()).hidden, motivos(f()).disabled], [true, true]);
  await pulsar(f().querySelector('[data-pick-opt="NO ANALIZADA"]'));
  assert.deepEqual([f().elements.category.value, motivos(f()).hidden, motivos(f()).disabled], ['NO ANALIZADA', false, false]);
  await pulsar(f().querySelector('[name="unanalyzed"][value="sin-logs"]'));
  assert.equal(new FormData(f()).get('unanalyzed'), 'sin-logs');
  const busca = f().querySelector('[data-cat-search]');
  busca.value = 'bug';
  busca.dispatchEvent(new window.Event('input', { bubbles: true }));
  assert.deepEqual([motivos(f()).hidden, motivos(f()).disabled, new FormData(f()).get('unanalyzed')], [true, true, null]);
});

test('con NO ANALIZADA y su motivo en el borrador, vuelve elegido y a la vista', async (t) => {
  const { f } = await enElInformeCon(t, { category: 'NO ANALIZADA', unanalyzed: 'sin-trazas' });
  assert.deepEqual([motivos(f()).hidden, f().querySelector('[name="unanalyzed"]:checked').value], [false, 'sin-trazas']);
});

test('generar con NO ANALIZADA sin decir por qué no arranca: señala los motivos y dice qué falta', async (t) => {
  const { f } = await enElInformeCon(t, { category: 'NO ANALIZADA', unanalyzed: '' });
  await pulsar(f().querySelector('[data-generate]'));
  assert.deepEqual([motivos(f()).classList.contains('blink'), motivos(f()).querySelector(conMarca('aviso-de-lo-que-falta')).textContent, f().querySelector('[data-generate]').hidden], [true, 'Elige por qué no se analizó', false]);
});

test('generar con NO ANALIZADA y su motivo arranca', async (t) => {
  const { f } = await enElInformeCon(t, { category: 'NO ANALIZADA', unanalyzed: 'sin-logs' });
  t.mock.timers.enable({ apis: ['setTimeout'] });
  await pulsar(f().querySelector('[data-generate]'));
  assert.equal(f().querySelector('[data-generate]').hidden, true);
});
