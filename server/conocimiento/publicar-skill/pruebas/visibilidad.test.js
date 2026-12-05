import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tokenDe } from '../ayudantes-visibilidad.js';
import { HUELLA_SGA } from '../../compartido/pruebas/constantes.js';
import { COMUNES, HUELLA_AJENA, TOKEN_SGA, VISIBILIDADES_QUE_NO_VALEN } from './constantes.js';

test('la huella de uno de sus tokens da ese token', () => {
  assert.equal(tokenDe(['otro-token', TOKEN_SGA], HUELLA_SGA), TOKEN_SGA);
});

for (const visibilidad of COMUNES) {
  test(`sin visibilidad, es común: ${JSON.stringify(visibilidad)}`, () => {
    assert.equal(tokenDe([TOKEN_SGA], visibilidad), null);
  });
}

for (const visibilidad of [HUELLA_AJENA, ...VISIBILIDADES_QUE_NO_VALEN]) {
  test(`una visibilidad que no es de ninguno de sus tokens no da nada: ${JSON.stringify(visibilidad)}`, () => {
    assert.equal(tokenDe([TOKEN_SGA], visibilidad), undefined);
  });
}

test('sin tokens no hay ninguna que valga', () => {
  assert.equal(tokenDe([], HUELLA_SGA), undefined);
});
