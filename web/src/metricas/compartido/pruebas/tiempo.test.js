import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIA, MS_POR_MINUTO } from '../constantes-tiempo.js';

test('los minutos de un día y los milisegundos de un minuto', () => {
  assert.deepEqual([DIA, MS_POR_MINUTO], [1440, 60000]);
});
