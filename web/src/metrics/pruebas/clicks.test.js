import { test } from 'node:test';
import assert from 'node:assert/strict';
import { firstClick, closesOnPress } from '../clicks.js';

test('firstClick: actúa con el primer clic (o con teclado, sin clics) y no con los siguientes de un doble clic', () => {
  assert.equal(firstClick(1), true);
  assert.equal(firstClick(0), true);
  assert.equal(firstClick(2), false);
  assert.equal(firstClick(3), false);
  assert.equal(firstClick(Number.MAX_SAFE_INTEGER), false);
  assert.equal(firstClick(undefined), false);
});

test('closesOnPress: cierra solo al pulsar una vez sobre el fondo', () => {
  assert.equal(closesOnPress(true, 1), true);
  assert.equal(closesOnPress(false, 1), false);
  assert.equal(closesOnPress(true, 2), false);
  assert.equal(closesOnPress(true, 0), false);
  assert.equal(closesOnPress(false, 2), false);
  assert.equal(closesOnPress(true, undefined), false);
});
