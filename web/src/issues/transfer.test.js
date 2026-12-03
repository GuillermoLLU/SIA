import test from 'node:test';
import assert from 'node:assert/strict';
import { reassignForm, readReassign } from './transfer.js';

test('sin compañeros que conozcan su origen: el selector apagado dice por qué', () => {
  assert.match(reassignForm('INC1', { empty: 'Nadie más tiene el conocimiento de SISU' }), /data-pick-btn[^>]*disabled[^>]*>.*Nadie más tiene el conocimiento de SISU/);
  assert.match(reassignForm('INC1'), /data-pick-btn[^>]*disabled[^>]*>.*No hay más personas en Issues/);
});

test('reasignar a un compañero: hacen falta él y el motivo', () => {
  assert.deepEqual(readReassign({ to: '', comment: 'x' }), { missing: 'Compañero' });
  assert.deepEqual(readReassign({ to: 'u1', comment: '  ' }), { missing: 'Motivo' });
  assert.deepEqual(readReassign({ comment: 'x' }), { missing: 'Compañero' });
  assert.deepEqual(readReassign({ to: 'u1' }), { missing: 'Motivo' });
  assert.deepEqual(readReassign({ to: 'u2', comment: ' Lo lleva él ' }), { values: { to: 'u2', comment: 'Lo lleva él' } });
});

test('reasignar el escalado de otro: solo a un compañero, sin las opciones de arriba', () => {
  const html = reassignForm('INC9', { people: [{ id: 'u2', name: 'César' }], empty: 'Nadie más tiene el conocimiento de SGA' });
  assert.match(html, /<form class="iss-act-form" data-act-form="reassign" novalidate>\s*<header><h3>Reasignar a un compañero<\/h3><span>INC9<\/span><\/header>/);
  assert.doesNotMatch(html, /tr-seg|data-transfer-mode|data-transfer-pane="team"|Equipo/);
  assert.match(html, /data-transfer-pane="person">/);
  assert.match(html, /data-pick-opt="u2"[^>]*>César</);
  assert.match(html, /type="submit"[^>]*disabled>Reasignar</);
});
