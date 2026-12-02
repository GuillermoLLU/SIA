import test from 'node:test';
import assert from 'node:assert/strict';
import { createSnowflake } from '../snowflake.js';
import { gate, sdkContado } from './ayudantes.js';
import { SNOWFLAKE_CONFIG } from './constantes.js';

test('cancelar mientras se prepara el conector: no se abre la conexión ni, con ella, el navegador del SSO', async () => {
  const abiertas = [], puerta = gate(), ctl = new AbortController();
  let conectando = 0;
  const sf = createSnowflake({ loadSdk: async () => { await puerta.shut; return sdkContado(abiertas); }, config: () => SNOWFLAKE_CONFIG });
  const paso = sf.rows('SELECT 1', [], { onConnect: () => { conectando++; }, signal: ctl.signal })[Symbol.asyncIterator]().next();
  ctl.abort();
  puerta.open();
  assert.deepEqual(await paso, { value: undefined, done: true });
  assert.deepEqual(abiertas, []);
  assert.equal(conectando, 0);
});

test('sin cancelar, el conector abre la conexión de siempre', async () => {
  const abiertas = [];
  const sf = createSnowflake({ loadSdk: async () => sdkContado(abiertas), config: () => SNOWFLAKE_CONFIG });
  const filas = [];
  for await (const fila of sf.rows('SELECT 1', [], { signal: new AbortController().signal })) filas.push(fila);
  assert.deepEqual([filas, abiertas], [[], [true]]);
});
