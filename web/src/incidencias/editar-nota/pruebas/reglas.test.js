import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cambioDeNota } from '../ayudantes-reglas.js';
import { AVISO, FALTA_LA_NOTA } from '../constantes.js';

test('el cambio lleva el texto sin espacios ni saltos a los lados, y los de dentro tal cual', () => {
  assert.deepEqual(cambioDeNota('  Hola\n\nadiós \t'), { body: 'Hola\n\nadiós' });
  assert.deepEqual([FALTA_LA_NOTA, AVISO], ['Falta: la nota.', 'Nota editada.']);
});
