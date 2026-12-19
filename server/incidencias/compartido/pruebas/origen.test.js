import { test } from 'node:test';
import assert from 'node:assert/strict';
import { origenesDe, origenParaLaBase, paraSusOrigenes } from '../origen.js';
import { fotoFija, issue } from './ayudantes.js';

for (const [grupos, ids] of [
  [['SISU'], ['INC2']],
  [['SGA', 'SISU'], ['INC1', 'INC2']],
  [[' sga '], ['INC1']],
  [[null, 'SGA'], ['INC1']],
  [[], []],
  [undefined, ['INC1', 'INC2']],
  [null, ['INC1', 'INC2']],
]) {
  test(`con ${JSON.stringify(grupos)} lleva ${JSON.stringify(ids)}`, () => assert.deepEqual(paraSusOrigenes([issue('INC1'), issue('INC2', { sisu: true })], grupos).map(({ id }) => id), ids));
}

test('el origen para la base, de la issue de la foto; si ya no está, sin origen', () => assert.deepEqual([origenParaLaBase(fotoFija(), 'INC1'), origenParaLaBase(fotoFija(), 'INC2'), origenParaLaBase(fotoFija(), 'INC9')], [{ p_origin: 'SGA' }, { p_origin: 'SISU' }, {}]));

test('los orígenes de cada incidencia de la foto, para la base', () => {
  const foto = { buscar: (id) => ({ INC1: issue('INC1'), INC2: issue('INC2', { sisu: true }) })[id] };
  assert.deepEqual([origenesDe(foto, ['INC1', 'INC2']), origenesDe(foto, [])], [{ INC1: 'SGA', INC2: 'SISU' }, {}]);
});
