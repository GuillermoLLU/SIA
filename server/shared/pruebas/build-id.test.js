import test from 'node:test';
import assert from 'node:assert/strict';
import { buildId } from '../build-id.js';
import { VERSION } from './constantes.js';

test('buildId: la app se identifica por su versión y el modo desarrollo, además, por serlo', () => {
  assert.equal(buildId(VERSION, false), VERSION);
  assert.equal(buildId(VERSION, true), `${VERSION}-dev`);
});

test('buildId: una versión vacía, la de un SIA tan antiguo que su ping no la decía, sigue distinguiendo el modo', () => {
  assert.equal(buildId('', false), '');
  assert.equal(buildId('', true), '-dev');
});
