import { test } from 'node:test';
import assert from 'node:assert/strict';
import { firstClick } from '../clicks.js';

test('firstClick: actúa con el primer clic (o con teclado, sin clics) y no con los siguientes de un doble clic', () => {
  assert.equal(firstClick(1), true);
  assert.equal(firstClick(0), true);
  assert.equal(firstClick(2), false);
  assert.equal(firstClick(3), false);
  assert.equal(firstClick(Number.MAX_SAFE_INTEGER), false);
  assert.equal(firstClick(undefined), false);
});
