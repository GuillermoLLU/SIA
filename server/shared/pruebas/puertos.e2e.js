import { test } from 'node:test';
import assert from 'node:assert/strict';
import { choosePair } from '../ports.js';
import { buildId } from '../build-id.js';
import { callado, puertoLibre, siaFalso } from './ayudantes.js';
import { E2E, VERSION } from './constantes.js';

test('el modo desarrollo no adopta el bridge de la app instalada de la misma versión; la app y otro desarrollo, sí', E2E, async (t) => {
  const app = await siaFalso(t, { sia: true, version: VERSION, dev: false });
  const desarrollo = await siaFalso(t, { sia: true, version: VERSION, dev: true });
  const libre = [await puertoLibre(), await puertoLibre()];

  assert.deepEqual(await choosePair(buildId(VERSION, true), { pairs: [[0, app], libre], log: callado }), { ws: libre[0], api: libre[1] });
  assert.deepEqual(await choosePair(buildId(VERSION, false), { pairs: [[0, app], libre], log: callado }), { ws: 0, api: app });
  assert.deepEqual(await choosePair(buildId(VERSION, true), { pairs: [[0, desarrollo], libre], log: callado }), { ws: 0, api: desarrollo });
  assert.deepEqual(await choosePair(buildId(VERSION, false), { pairs: [[0, desarrollo], libre], log: callado }), { ws: libre[0], api: libre[1] });
});
