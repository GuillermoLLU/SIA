import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearCandado } from '../candado.js';
import { candadoConPin, configFalsa } from './ayudantes.js';
import { NO_PINES } from './constantes.js';

test('sin nada guardado: sin PIN y sin echar', () => {
  const candado = crearCandado(configFalsa());
  assert.equal(candado.tienePin(), false);
  assert.equal(candado.echado(), false);
});

test('poner el PIN guarda su derivada, sin echar el candado y sin tocar el resto de la config', () => {
  const config = configFalsa({ jira: { baseUrl: 'x' }, lock: { locked: true } });
  const candado = crearCandado(config);
  candado.ponerPin('1234');
  assert.equal(candado.tienePin(), true);
  assert.equal(config.actual().lock.locked, false);
  assert.deepEqual(config.actual().jira, { baseUrl: 'x' });
  assert.match(config.actual().lock.salt, /^[0-9a-f]{32}$/);
  assert.doesNotMatch(JSON.stringify(config.actual()), /1234/);
});

test('cada PIN lleva su propia sal', () => {
  const uno = candadoConPin('1234').config.actual().lock;
  const otro = candadoConPin('1234').config.actual().lock;
  assert.notEqual(uno.salt, otro.salt);
  assert.notEqual(uno.hash, otro.hash);
});

test('probar acierta solo con el PIN guardado', () => {
  const { candado } = candadoConPin('1234');
  assert.deepEqual(candado.probar('1234'), { ok: true });
  assert.deepEqual(candado.probar('4321'), { ok: false });
});

test('lo que no es un PIN falla sin contar para el freno', () => {
  const { candado } = candadoConPin('1234');
  for (const valor of ['', '12a4', '12345', 1234, null, undefined]) assert.deepEqual(candado.probar(valor), { ok: false });
  assert.deepEqual(candado.probar('1234'), { ok: true });
});

test('cinco PIN equivocados frenan al candado', () => {
  const { candado } = candadoConPin('1234');
  for (let i = 0; i < 4; i += 1) candado.probar('0000');
  assert.deepEqual(candado.probar('0000'), { ok: false, wait: 30 });
  assert.deepEqual(candado.probar('1234'), { ok: false, wait: 30 });
});

test('echar y quitar el candado se guarda', () => {
  const { candado, config } = candadoConPin('1234');
  candado.echar(true);
  assert.equal(candado.echado(), true);
  assert.equal(config.actual().lock.locked, true);
  candado.echar(false);
  assert.equal(candado.echado(), false);
  assert.equal(config.actual().lock.locked, false);
});

test('arranca echado si así se quedó y hay PIN', () => {
  const { config } = candadoConPin('1234', { echado: true });
  assert.equal(crearCandado(config).echado(), true);
});

test('no arranca echado sin un PIN válido, aunque la config lo diga', () => {
  assert.equal(crearCandado(configFalsa({ lock: { locked: true, hash: 'x' } })).echado(), false);
});

test('no arranca echado si se quedó abierto', () => {
  const { config } = candadoConPin('1234');
  assert.equal(crearCandado(config).echado(), false);
});

test('si el PIN desaparece de la config con el candado echado, ninguno lo abre', () => {
  const { candado, config } = candadoConPin('1234', { echado: true });
  config.patch({ lock: { locked: true } });
  assert.deepEqual(candado.probar('1234'), { ok: false });
});

test('poner un PIN válido dice que lo ha guardado', () => {
  assert.equal(crearCandado(configFalsa()).ponerPin('0000'), true);
});

for (const valor of NO_PINES) {
  test(`poner lo que no es un PIN no guarda nada y lo dice: ${JSON.stringify(valor)}`, () => {
    const config = configFalsa({ lock: { locked: false } });
    const candado = crearCandado(config);
    assert.equal(candado.ponerPin(valor), false);
    assert.deepEqual(config.actual(), { lock: { locked: false } });
    assert.equal(candado.tienePin(), false);
  });
}
