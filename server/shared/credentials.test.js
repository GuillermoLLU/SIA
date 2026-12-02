import { test } from 'node:test';
import assert from 'node:assert/strict';
import { headerValue } from './credentials.js';

test('headerValue: solo ASCII visible, sin comas, unidos por coma', () => {
  assert.equal(headerValue(['tokA', ' tokB ', '', null]), 'tokA,tokB');
  assert.equal(headerValue(['con espacio', 'con,coma', 'ñ', 'ok']), 'ok');
  assert.equal(headerValue('solo'), 'solo');
  assert.equal(headerValue([]), '');
  assert.equal(headerValue(undefined), '');
});
