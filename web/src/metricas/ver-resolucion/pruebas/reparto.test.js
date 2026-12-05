import { test } from 'node:test';
import assert from 'node:assert/strict';
import { celdaDelReparto } from '../ayudantes-reparto.js';

test('una celda del reparto: con el tono justo en 50, en oscuro sin el texto claro; por encima, con él', () => {
  assert.equal(celdaDelReparto({ c: [22], n: 47 }, 0, { max: 1, ultima: false }, 'c', 'data-f="x"', (parte) => parte.toFixed(2)), '<td class="c " style="--mt-a:50%" data-f="x" data-tip="0.47">47 %</td>');
  assert.equal(celdaDelReparto({ c: [23], n: 47 }, 0, { max: 1, ultima: false }, 'c', '', () => ''), '<td class="c mt-hot" style="--mt-a:52%"  data-tip="">49 %</td>');
});

test('en la fila de todas, sin tono; sin ninguna, la celda vacía', () => {
  assert.equal(celdaDelReparto({ c: [0], n: 0 }, 0, { max: 1, ultima: true }, 'c', '', () => 'nada'), '<td class="c " style="--mt-a:0%"  data-tip="nada"></td>');
});
