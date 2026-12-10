import { test } from 'node:test';
import assert from 'node:assert/strict';
import { escribir, montar, pulsar } from './ayudantes.js';
import { CON_RESOLUCION, INICIO } from './constantes.js';

test('con la nota de Remedy: al cambiarla, su marca pasa a «Restaurar», que la deja como estaba', async (t) => {
  const { f } = await montar(t, { inicio: { ...INICIO, check: CON_RESOLUCION } });
  const marca = f().querySelector('[data-restore-note]');
  assert.deepEqual([f().elements.note.value, marca.disabled, marca.classList.contains('changed')], ['Se libera', true, false]);
  escribir(f(), 'note', 'Se libera el bulto');
  assert.deepEqual([marca.disabled, marca.classList.contains('changed')], [false, true]);
  await pulsar(marca.querySelector('[data-restore]'));
  assert.deepEqual([f().elements.note.value, marca.disabled, document.activeElement.dataset.ed], ['Se libera', true, 'note']);
});

test('sin nota de Remedy, escribir la nota no busca marca', async (t) => {
  const { f } = await montar(t);
  escribir(f(), 'note', 'Mía');
  assert.equal(f().querySelector('[data-restore-note]'), null);
});
