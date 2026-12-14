import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lasMias, sinResolver } from '../ayudantes-reglas.js';

test('las mías llevan el Jira de su escalado, sin las de Jira resuelto y en su orden', () => {
  const mias = [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }];
  const escalados = [{ id: 'b', jira: { state: 'open' } }, { id: 'c', jira: { state: 'resolved' } }, { id: 'd', jira: { state: 'discarded' } }, { id: 'z', jira: { state: 'open' } }];
  assert.deepEqual(lasMias(mias, escalados), [{ id: 'a' }, { id: 'b', jira: { state: 'open' } }, { id: 'd', jira: { state: 'discarded' } }]);
});

test('sin pendientes ni escalados no sale ninguna', () => {
  assert.deepEqual([lasMias([], []), sinResolver([])], [[], []]);
});

test('los del equipo, sin los de Jira resuelto y en su orden', () => {
  const escalados = [{ id: 'a', jira: { state: 'open' } }, { id: 'b', jira: { state: 'resolved' } }, { id: 'c', jira: { state: 'discarded' } }];
  assert.deepEqual(sinResolver(escalados).map(({ id }) => id), ['a', 'c']);
});
