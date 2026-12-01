import test from 'node:test';
import assert from 'node:assert/strict';
import { can } from './views.js';

test('can: solo las vistas que tiene', () => {
  assert.equal(can({ views: ['links'] }, 'links'), true);
  assert.equal(can({ views: ['links'] }, 'people'), false);
  assert.equal(can({}, 'links'), false);
  assert.equal(can(null, 'links'), false);
});

test('canChat: el Chat con su vista; el chat de una issue, con Issues', async () => {
  const { canChat } = await import('./views.js');
  assert.equal(canChat({ views: ['chat'] }), true);
  assert.equal(canChat({ views: ['issues'] }), false);
  assert.equal(canChat({ views: ['issues'] }, { issue: true }), true);
  assert.equal(canChat({ views: ['chat'] }, { issue: true }), false);
  assert.equal(canChat(null), false);
});
